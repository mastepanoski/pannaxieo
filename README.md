# Pannaxieo (PAN)

> A distributed microservices platform for finding lost pets using per-pet neural network training and geolocation.

![License](https://img.shields.io/badge/license-MIT-green)
![Node.js](https://img.shields.io/badge/Node.js-14.x-green)
![Python](https://img.shields.io/badge/Python-3.8-blue)
![Docker](https://img.shields.io/badge/Docker-Enabled-blue)

## 📖 Overview

**Pannaxieo** is a platform designed to solve the problem of lost pets. It works by training individual neural networks for each registered pet using data augmentation. This unique approach overcomes the difficulty of distinguishing specific animals within the same breed by learning their subtle, individual features. When a lost pet is found, its image is compared against local models to identify matches and notify owners.

This project demonstrates a polyglot microservices architecture, orchestrating services written in Node.js and Python via REST, gRPC, and NATS messaging.

For a deep dive into the system architecture and design decisions, please read the [Project Documentation](PROJECT_DOCUMENTATION.md).

## 🏗 Architecture

```mermaid
graph LR
    Client -->|HTTP| API[Pet Services]
    API -->|NATS| Processor[Task Processor]
    Processor -->|gRPC| Generator[Feature Generator]
    API -->|HTTP| Classifier[Pet Classifier]
    
    API --> DB[(MySQL)]
```

## 🚀 Services

| Service | Tech Stack | Description |
|---------|------------|-------------|
| **Pet Services** | Node.js, Hapi, MySQL | Core API for user and profile management. |
| **Pet Classifier** | Python, Flask, TensorFlow | ML service for image classification. |
| **Task Processor** | Node.js, NATS | Background worker for async tasks. |
| **Feature Generator** | Python, gRPC | High-performance feature extraction. |

## 🛠 Installation & Usage

### Prerequisites
- Docker & Docker Compose
- Node.js & npm
- Python 3 & pipenv

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/pannaxieo.git
   cd pannaxieo
   ```

2. **Configure Environment**
   Ensure all `.env` files in the service directories are configured (see [Documentation](PROJECT_DOCUMENTATION.md#configuration)).

3. **Start All Services**
   Use the provided helper script to spin up the entire stack:
   ```bash
   ./startall.sh
   ```

4. **Stop Services**
   ```bash
   ./stopall.sh
   ```

## 📚 Documentation

Detailed documentation is available in [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md), covering:
- Detailed System Architecture
- Service-to-Service Communication
- Development Setup
- Detailed System Architecture
- Service-to-Service Communication
- Development Setup
- Educational Notes

**Read in other languages:**
- [Español](docs/es/PROJECT_DOCUMENTATION.md)
- [Português](docs/pt/PROJECT_DOCUMENTATION.md)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
