# PAN Project Documentation

## 1. Introduction

**PAN** (Pannaxieo) is a distributed system originally designed to help reunite lost pets with their owners. The core concept involves creating a unique neural network model for each registered pet (primarily dogs) using augmented photos.

This approach was chosen to address the challenge of distinguishing between individual animals of the same breed, where general feature extraction often fails to identify unique characteristics. By training a dedicated model for each pet, the system learns the subtle nuances specific to that individual.

When a lost pet is sighted, a finder can upload a photo. The system then compares this photo against the neural networks of registered pets within a specific geographic radius. If a match is found with a high enough confidence score, the system facilitates contact with the potential owner.

While the current codebase demonstrates a microservices architecture for pet profile management and image classification, this specific "lost & found" logic drives the underlying design decisions, such as the need for retraining models and geographic filtering.

## 2. System Architecture (C4 Model)

To provide a deeper understanding of the system's design and the interactions between its components, we utilize the **C4 Model**. This approach allows us to zoom in from a high-level system context down to the code-level components.

### 2.1. Level 1: System Context Diagram

This diagram shows the big picture: how external actors interact with the Pannaxieo system.

```mermaid
C4Context
    title System Context Diagram for Pannaxieo

    Person(petOwner, "Pet Owner", "A user who registers their pet and uploads photos.")
    Person(finder, "Pet Finder", "A user who finds a lost pet and uploads a photo to find the owner.")
    
    System(pannaxieo, "Pannaxieo System", "Allows users to register pets, train custom neural networks, and match lost pets using AI.")
    
    System_Ext(googleMaps, "Google Maps API", "Used for geolocation and radius calculation (conceptual).")
    
    Rel(petOwner, pannaxieo, "Registers pet, Uploads training photos")
    Rel(finder, pannaxieo, "Uploads photo of found pet")
    Rel(pannaxieo, googleMaps, "Geocoding & Maps")
```

### 2.2. Level 2: Container Diagram

Zooming in, we see the independently deployable units (containers) that make up the system. This highlights the polyglot microservices architecture.

```mermaid
C4Container
    title Container Diagram for Pannaxieo

    Person(user, "User", "Pet Owner or Finder")

    Container_Boundary(c1, "Pannaxieo System") {
        Container(api, "Pet Services API", "Node.js, Hapi", "Handles HTTP requests, user auth, and business logic.")
        Container(db, "Main Database", "MySQL", "Stores user profiles, pet metadata, and image references.")
        Container(nats, "Message Broker", "NATS", "Asynchronous messaging for decoupling services.")
        
        Container(classifier, "Pet Classifier Service", "Python, Flask, TensorFlow", "Classifies images (Dog/Cat) and manages retraining schedules.")
        
        Container(taskProc, "Task Processor", "Node.js", "Consumes background tasks (e.g., feature generation requests).")
        Container(featGen, "Feature Generator", "Python, gRPC", "Generates feature vectors and trains per-pet models.")
    }

    Rel(user, api, "Uses", "JSON/HTTPS")
    Rel(api, db, "Reads/Writes", "SQL")
    Rel(api, nats, "Publishes events", "NATS Protocol")
    Rel(api, classifier, "Requests classification", "JSON/HTTP")
    
    Rel(nats, taskProc, "Subscribes to tasks", "NATS Protocol")
    Rel(taskProc, featGen, "Invokes processing", "gRPC/Protobuf")
    
    Rel(classifier, db, "Updates training status", "SQL")
```

### 2.3. Level 3: Component Diagram - Feature Processing

This diagram focuses on the complex "Feature Processing" workflow, demonstrating the interaction between the Node.js orchestrator and the Python AI worker.

```mermaid
C4Component
    title Component Diagram - Feature Processing & Training

    Container_Boundary(profilefeatureservice, "Profile Feature Service") {
        Component(taskListener, "Task Listener", "Node.js", "Listens for 'generate_features' events from NATS.")
        Component(grpcClient, "gRPC Client", "Node.js", "Marshals data and calls the Python service.")
        
        Component(grpcServer, "gRPC Server", "Python", "Receives image paths and pet IDs.")
        Component(imgProc, "Image Preprocessor", "Python/OpenCV", "Augments images (rotation, noise, cropping).")
        Component(modelTrainer, "Model Trainer", "Python/TensorFlow", "Fine-tunes a base model for the specific pet.")
        Component(modelStore, "Model Storage", "File System", "Saves the serialized .h5 models.")
    }

    Rel(taskListener, grpcClient, "Triggers")
    Rel(grpcClient, grpcServer, "gRPC Call")
    Rel(grpcServer, imgProc, "Process Images")
    Rel(imgProc, modelTrainer, "Train on augmented data")
    Rel(modelTrainer, modelStore, "Persist Model")
```

## 3. Architectural Decisions & Expertise

### 3.1. Polyglot Microservices
We chose a **polyglot architecture** to leverage the strengths of different ecosystems:
- **Node.js (Hapi.js)**: Selected for the API Gateway and I/O-bound tasks due to its non-blocking event loop and excellent JSON handling. It efficiently manages high-concurrency HTTP requests and orchestrates async tasks.
- **Python**: The de-facto standard for Machine Learning. We use it for the `PetClassifier` and `FeatureGenerator` to access libraries like TensorFlow, Keras, and OpenCV.
- **Communication**: We use **gRPC** for internal communication between the Node.js processor and the Python generator. This ensures type safety (via Protobuf) and high performance for the heavy data payloads involved in image processing, compared to standard REST JSON.

### 3.2. Event-Driven Architecture (NATS)
To prevent the user-facing API from blocking during heavy ML operations, we implemented an **Event-Driven Architecture** using NATS.
- When a user uploads photos, the API acknowledges the request immediately and publishes a message.
- The `TaskProcessor` consumes this message asynchronously.
- This ensures the UI remains snappy even if the system is training a complex neural network in the background.

### 3.3. The "Per-Pet" Model Strategy
As mentioned in the introduction, generic breed classifiers often fail to distinguish between two Golden Retrievers. Our solution involves **Transfer Learning**:
1.  We start with a pre-trained base model (e.g., MobileNet or ResNet) that understands general features (edges, shapes, "dog-ness").
2.  For each registered pet, we create a "branch" or a small custom top layer.
3.  We use **Data Augmentation** to generate hundreds of variations of the user's uploaded photos (lighting changes, rotations) to prevent overfitting on the limited dataset provided by the user.
4.  This results in a highly specialized model capable of recognizing *that specific dog* with high confidence.

## 3. Detailed Service Descriptions

### 3.1. Pet Services (`petservices`)
The main entry point for the application. It handles:
- **API**: RESTful API using Hapi.js.
- **Data**: Manages data persistence using Sequelize (MySQL).
- **Messaging**: Publishes events/tasks to NATS.
- **Image Processing**: Uses `sharp` for image manipulation.

**Key Dependencies:** `@hapi/hapi`, `sequelize`, `nats`, `sharp`, `axios`.

### 3.2. Pet Classifier Service (`petclassifierservice`)
A dedicated ML service for classifying images.
- **Endpoints**:
    - `POST /classification`: Predicts if an image is a dog or a cat.
    - `POST /markToRetrain`: Schedules an image for retraining.
- **Stack**: Python, Pipenv.
- **Deployment**: Dockerized.

### 3.3. Profile Feature Service (`profilefeatureservice`)
Responsible for extracting or generating features from pet profiles asynchronously.

#### Task Processor (`taskprocessor`)
- Listens to NATS subjects for new tasks.
- Invokes the `featuregenerator` via gRPC.
- **Stack**: Node.js, `grpc`, `nats`.

#### Feature Generator (`featuregenerator`)
- A gRPC server that performs the heavy lifting of feature extraction.
- **Stack**: Python, gRPC.
- **Deployment**: Dockerized.

## 4. Technology Stack

- **Languages**: Node.js (JavaScript), Python.
- **Web Frameworks**: Hapi.js (Node), Flask/Custom (Python).
- **Communication**: HTTP (REST), gRPC (Protobuf), NATS (Pub/Sub).
- **Database**: MySQL.
- **Containerization**: Docker.
- **Process Management**: PM2 (for Node.js services).
- **Package Managers**: `npm`/`yarn` (Node), `pipenv` (Python).

## 5. Setup and Usage

### Prerequisites
- Docker & Docker Compose
- Node.js & npm/yarn
- Python 3 & pipenv
- MySQL instance (configured in `.env` files)

### Running the System
The project includes a master script to start all services:

```bash
./startall.sh
```

This script performs the following:
1. Prunes unused Docker objects.
2. Starts `profilefeatureservice` (Docker).
3. Starts `petclassifierservice` (Docker).
4. Starts `featuregenerator` (Docker).
5. Starts `taskprocessor` (PM2).
6. Starts `petservices` (PM2).

### Stopping the System
To stop all services:

```bash
./stopall.sh
```

### Configuration
Each service has its own `.env` file (or `.env.default`) that needs to be configured. Ensure the following are set up:
- **Database Credentials**: Host, User, Password, DB Name.
- **NATS URL**: Location of the NATS server.
- **Service URLs**: Endpoints for inter-service communication.

## 6. Educational Notes
- **Microservices**: Observe how the system is split by responsibility (Web API vs ML vs Background Tasks).
- **Polyglot Architecture**: Notice the use of the best tool for the job (Node.js for I/O heavy API, Python for ML).
- **Async Processing**: The use of NATS allows the API to remain responsive while heavy tasks are processed in the background.
