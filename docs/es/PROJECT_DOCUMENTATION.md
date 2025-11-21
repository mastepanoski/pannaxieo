# Documentación del Proyecto PAN

## 1. Introducción

**PAN** (Pannaxieo) es un sistema distribuido diseñado originalmente para ayudar a reunir mascotas perdidas con sus dueños. El concepto central implica crear un modelo de red neuronal único para cada mascota registrada (principalmente perros) utilizando fotos aumentadas.

Este enfoque fue elegido para abordar el desafío de distinguir entre animales individuales de la misma raza, donde la extracción de características generales a menudo falla en identificar características únicas. Al entrenar un modelo dedicado para cada mascota, el sistema aprende los matices sutiles específicos de ese individuo.

Cuando se avista una mascota perdida, quien la encuentra puede subir una foto. El sistema luego compara esta foto con las redes neuronales de las mascotas registradas dentro de un radio geográfico específico. Si se encuentra una coincidencia con una puntuación de confianza lo suficientemente alta, el sistema facilita el contacto con el posible dueño.

Si bien el código actual demuestra una arquitectura de microservicios para la gestión de perfiles de mascotas y la clasificación de imágenes, esta lógica específica de "objetos perdidos" impulsa las decisiones de diseño subyacentes, como la necesidad de reentrenar modelos y el filtrado geográfico.

## 2. Arquitectura del Sistema (Modelo C4)

Para proporcionar una comprensión más profunda del diseño del sistema y las interacciones entre sus componentes, utilizamos el **Modelo C4**. Este enfoque nos permite hacer zoom desde un contexto de sistema de alto nivel hasta los componentes a nivel de código.

### 2.1. Nivel 1: Diagrama de Contexto del Sistema

Este diagrama muestra el panorama general: cómo los actores externos interactúan con el sistema Pannaxieo.

```mermaid
C4Context
    title Diagrama de Contexto del Sistema para Pannaxieo

    Person(petOwner, "Dueño de Mascota", "Un usuario que registra su mascota y sube fotos.")
    Person(finder, "Buscador de Mascotas", "Un usuario que encuentra una mascota perdida y sube una foto para encontrar al dueño.")
    
    System(pannaxieo, "Sistema Pannaxieo", "Permite a los usuarios registrar mascotas, entrenar redes neuronales personalizadas y emparejar mascotas perdidas usando IA.")
    
    System_Ext(googleMaps, "API de Google Maps", "Usado para geolocalización y cálculo de radio (conceptual).")
    
    Rel(petOwner, pannaxieo, "Registra mascota, Sube fotos de entrenamiento")
    Rel(finder, pannaxieo, "Sube foto de mascota encontrada")
    Rel(pannaxieo, googleMaps, "Geocodificación y Mapas")
```

### 2.2. Nivel 2: Diagrama de Contenedores

Haciendo zoom, vemos las unidades desplegables independientemente (contenedores) que componen el sistema. Esto resalta la arquitectura de microservicios políglota.

```mermaid
C4Container
    title Diagrama de Contenedores para Pannaxieo

    Person(user, "Usuario", "Dueño de Mascota o Buscador")

    Container_Boundary(c1, "Sistema Pannaxieo") {
        Container(api, "API de Servicios de Mascotas", "Node.js, Hapi", "Maneja solicitudes HTTP, autenticación de usuarios y lógica de negocio.")
        Container(db, "Base de Datos Principal", "MySQL", "Almacena perfiles de usuarios, metadatos de mascotas y referencias de imágenes.")
        Container(nats, "Broker de Mensajería", "NATS", "Mensajería asíncrona para desacoplar servicios.")
        
        Container(classifier, "Servicio Clasificador de Mascotas", "Python, Flask, TensorFlow", "Clasifica imágenes (Perro/Gato) y gestiona horarios de reentrenamiento.")
        
        Container(taskProc, "Procesador de Tareas", "Node.js", "Consume tareas en segundo plano (ej. solicitudes de generación de características).")
        Container(featGen, "Generador de Características", "Python, gRPC", "Genera vectores de características y entrena modelos por mascota.")
    }

    Rel(user, api, "Usa", "JSON/HTTPS")
    Rel(api, db, "Lee/Escribe", "SQL")
    Rel(api, nats, "Publica eventos", "Protocolo NATS")
    Rel(api, classifier, "Solicita clasificación", "JSON/HTTP")
    
    Rel(nats, taskProc, "Se suscribe a tareas", "Protocolo NATS")
    Rel(taskProc, featGen, "Invoca procesamiento", "gRPC/Protobuf")
    
    Rel(classifier, db, "Actualiza estado de entrenamiento", "SQL")
```

### 2.3. Nivel 3: Diagrama de Componentes - Procesamiento de Características

Este diagrama se centra en el complejo flujo de trabajo de "Procesamiento de Características", demostrando la interacción entre el orquestador Node.js y el trabajador de IA en Python.

```mermaid
C4Component
    title Diagrama de Componentes - Procesamiento de Características y Entrenamiento

    Container_Boundary(profilefeatureservice, "Servicio de Características de Perfil") {
        Component(taskListener, "Oyente de Tareas", "Node.js", "Escucha eventos 'generate_features' de NATS.")
        Component(grpcClient, "Cliente gRPC", "Node.js", "Serializa datos y llama al servicio Python.")
        
        Component(grpcServer, "Servidor gRPC", "Python", "Recibe rutas de imágenes e IDs de mascotas.")
        Component(imgProc, "Preprocesador de Imágenes", "Python/OpenCV", "Aumenta imágenes (rotación, ruido, recorte).")
        Component(modelTrainer, "Entrenador de Modelos", "Python/TensorFlow", "Afina un modelo base para la mascota específica.")
        Component(modelStore, "Almacenamiento de Modelos", "Sistema de Archivos", "Guarda los modelos .h5 serializados.")
    }

    Rel(taskListener, grpcClient, "Dispara")
    Rel(grpcClient, grpcServer, "Llamada gRPC")
    Rel(grpcServer, imgProc, "Procesa Imágenes")
    Rel(imgProc, modelTrainer, "Entrena con datos aumentados")
    Rel(modelTrainer, modelStore, "Persiste Modelo")
```

## 3. Decisiones Arquitectónicas y Expertise

### 3.1. Microservicios Políglotas
Elegimos una **arquitectura políglota** para aprovechar las fortalezas de diferentes ecosistemas:
- **Node.js (Hapi.js)**: Seleccionado para la API Gateway y tareas vinculadas a E/S debido a su bucle de eventos no bloqueante y excelente manejo de JSON. Gestiona eficientemente solicitudes HTTP de alta concurrencia y orquesta tareas asíncronas.
- **Python**: El estándar de facto para Machine Learning. Lo usamos para el `PetClassifier` y `FeatureGenerator` para acceder a bibliotecas como TensorFlow, Keras y OpenCV.
- **Comunicación**: Usamos **gRPC** para la comunicación interna entre el procesador Node.js y el generador Python. Esto asegura seguridad de tipos (vía Protobuf) y alto rendimiento para las cargas de datos pesadas involucradas en el procesamiento de imágenes, en comparación con JSON REST estándar.

### 3.2. Arquitectura Orientada a Eventos (NATS)
Para evitar que la API orientada al usuario se bloquee durante operaciones pesadas de ML, implementamos una **Arquitectura Orientada a Eventos** usando NATS.
- Cuando un usuario sube fotos, la API reconoce la solicitud inmediatamente y publica un mensaje.
- El `TaskProcessor` consume este mensaje asíncronamente.
- Esto asegura que la UI permanezca ágil incluso si el sistema está entrenando una red neuronal compleja en segundo plano.

### 3.3. La Estrategia de Modelo "Por Mascota"
Como se mencionó en la introducción, los clasificadores de raza genéricos a menudo fallan en distinguir entre dos Golden Retrievers. Nuestra solución implica **Transfer Learning**:
1.  Comenzamos con un modelo base pre-entrenado (ej. MobileNet o ResNet) que entiende características generales (bordes, formas, "perridad").
2.  Para cada mascota registrada, creamos una "rama" o una pequeña capa superior personalizada.
3.  Usamos **Aumento de Datos** para generar cientos de variaciones de las fotos subidas por el usuario (cambios de iluminación, rotaciones) para prevenir el sobreajuste en el conjunto de datos limitado proporcionado por el usuario.
4.  Esto resulta en un modelo altamente especializado capaz de reconocer a *ese perro específico* con alta confianza.

## 4. Descripciones Detalladas de Servicios

### 4.1. Servicios de Mascotas (`petservices`)
El punto de entrada principal para la aplicación. Maneja:
- **API**: API RESTful usando Hapi.js.
- **Datos**: Gestiona la persistencia de datos usando Sequelize (MySQL).
- **Mensajería**: Publica eventos/tareas a NATS.
- **Procesamiento de Imágenes**: Usa `sharp` para manipulación de imágenes.

**Dependencias Clave:** `@hapi/hapi`, `sequelize`, `nats`, `sharp`, `axios`.

### 4.2. Servicio Clasificador de Mascotas (`petclassifierservice`)
Un servicio de ML dedicado para clasificar imágenes.
- **Endpoints**:
    - `POST /classification`: Predice si una imagen es un perro o un gato.
    - `POST /markToRetrain`: Programa una imagen para reentrenamiento.
- **Stack**: Python, Pipenv.
- **Despliegue**: Dockerizado.

### 4.3. Servicio de Características de Perfil (`profilefeatureservice`)
Responsable de extraer o generar características de perfiles de mascotas asíncronamente.

#### Procesador de Tareas (`taskprocessor`)
- Escucha temas de NATS para nuevas tareas.
- Invoca al `featuregenerator` vía gRPC.
- **Stack**: Node.js, `grpc`, `nats`.

#### Generador de Características (`featuregenerator`)
- Un servidor gRPC que realiza el trabajo pesado de extracción de características.
- **Stack**: Python, gRPC.
- **Despliegue**: Dockerizado.

## 5. Stack Tecnológico

- **Lenguajes**: Node.js (JavaScript), Python.
- **Frameworks Web**: Hapi.js (Node), Flask/Custom (Python).
- **Comunicación**: HTTP (REST), gRPC (Protobuf), NATS (Pub/Sub).
- **Base de Datos**: MySQL.
- **Contenerización**: Docker.
- **Gestión de Procesos**: PM2 (para servicios Node.js).
- **Gestores de Paquetes**: `npm`/`yarn` (Node), `pipenv` (Python).

## 6. Configuración y Uso

### Prerrequisitos
- Docker y Docker Compose
- Node.js y npm/yarn
- Python 3 y pipenv
- Instancia MySQL (configurada en archivos `.env`)

### Ejecutando el Sistema
El proyecto incluye un script maestro para iniciar todos los servicios:

```bash
./startall.sh
```

Este script realiza lo siguiente:
1. Poda objetos Docker no utilizados.
2. Inicia `profilefeatureservice` (Docker).
3. Inicia `petclassifierservice` (Docker).
4. Inicia `featuregenerator` (Docker).
5. Inicia `taskprocessor` (PM2).
6. Inicia `petservices` (PM2).

### Deteniendo el Sistema
Para detener todos los servicios:

```bash
./stopall.sh
```

### Configuración
Cada servicio tiene su propio archivo `.env` (o `.env.default`) que necesita ser configurado. Asegúrese de configurar lo siguiente:
- **Credenciales de Base de Datos**: Host, Usuario, Contraseña, Nombre de BD.
- **URL de NATS**: Ubicación del servidor NATS.
- **URLs de Servicios**: Endpoints para comunicación entre servicios.

## 7. Notas Educativas
- **Microservicios**: Observe cómo el sistema se divide por responsabilidad (API Web vs ML vs Tareas en Segundo Plano).
- **Arquitectura Políglota**: Note el uso de la mejor herramienta para el trabajo (Node.js para API pesada en E/S, Python para ML).
- **Procesamiento Asíncrono**: El uso de NATS permite que la API permanezca receptiva mientras las tareas pesadas se procesan en segundo plano.
