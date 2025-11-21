# Documentação do Projeto PAN

## 1. Introdução

**PAN** (Pannaxieo) é um sistema distribuído projetado originalmente para ajudar a reunir animais de estimação perdidos com seus donos. O conceito central envolve a criação de um modelo de rede neural único para cada animal registrado (principalmente cães) usando fotos aumentadas.

Essa abordagem foi escolhida para enfrentar o desafio de distinguir entre animais individuais da mesma raça, onde a extração de características gerais muitas vezes falha em identificar características únicas. Ao treinar um modelo dedicado para cada animal, o sistema aprende as nuances sutis específicas daquele indivíduo.

Quando um animal perdido é avistado, quem o encontra pode enviar uma foto. O sistema então compara essa foto com as redes neurais dos animais registrados dentro de um raio geográfico específico. Se uma correspondência for encontrada com uma pontuação de confiança alta o suficiente, o sistema facilita o contato com o possível dono.

Embora a base de código atual demonstre uma arquitetura de microsserviços para gerenciamento de perfis de animais e classificação de imagens, essa lógica específica de "achados e perdidos" impulsiona as decisões de design subjacentes, como a necessidade de retreinar modelos e filtragem geográfica.

## 2. Arquitetura do Sistema (Modelo C4)

Para fornecer uma compreensão mais profunda do design do sistema e das interações entre seus componentes, utilizamos o **Modelo C4**. Essa abordagem nos permite ampliar de um contexto de sistema de alto nível até os componentes em nível de código.

### 2.1. Nível 1: Diagrama de Contexto do Sistema

Este diagrama mostra o panorama geral: como os atores externos interagem com o sistema Pannaxieo.

```mermaid
C4Context
    title Diagrama de Contexto do Sistema para Pannaxieo

    Person(petOwner, "Dono do Animal", "Um usuário que registra seu animal e envia fotos.")
    Person(finder, "Buscador de Animais", "Um usuário que encontra um animal perdido e envia uma foto para encontrar o dono.")
    
    System(pannaxieo, "Sistema Pannaxieo", "Permite aos usuários registrar animais, treinar redes neurais personalizadas e combinar animais perdidos usando IA.")
    
    System_Ext(googleMaps, "API do Google Maps", "Usado para geolocalização e cálculo de raio (conceitual).")
    
    Rel(petOwner, pannaxieo, "Registra animal, Envia fotos de treinamento")
    Rel(finder, pannaxieo, "Envia foto de animal encontrado")
    Rel(pannaxieo, googleMaps, "Geocodificação e Mapas")
```

### 2.2. Nível 2: Diagrama de Contêineres

Ampliando, vemos as unidades implantáveis independentemente (contêineres) que compõem o sistema. Isso destaca a arquitetura de microsserviços poliglota.

```mermaid
C4Container
    title Diagrama de Contêineres para Pannaxieo

    Person(user, "Usuário", "Dono do Animal ou Buscador")

    Container_Boundary(c1, "Sistema Pannaxieo") {
        Container(api, "API de Serviços de Animais", "Node.js, Hapi", "Lida com solicitações HTTP, autenticação de usuários e lógica de negócios.")
        Container(db, "Banco de Dados Principal", "MySQL", "Armazena perfis de usuários, metadados de animais e referências de imagens.")
        Container(nats, "Broker de Mensagens", "NATS", "Mensageria assíncrona para desacoplar serviços.")
        
        Container(classifier, "Serviço Classificador de Animais", "Python, Flask, TensorFlow", "Classifica imagens (Cão/Gato) e gerencia agendamentos de retreinamento.")
        
        Container(taskProc, "Processador de Tarefas", "Node.js", "Consome tarefas em segundo plano (ex: solicitações de geração de características).")
        Container(featGen, "Gerador de Características", "Python, gRPC", "Gera vetores de características e treina modelos por animal.")
    }

    Rel(user, api, "Usa", "JSON/HTTPS")
    Rel(api, db, "Lê/Escreve", "SQL")
    Rel(api, nats, "Publica eventos", "Protocolo NATS")
    Rel(api, classifier, "Solicita classificação", "JSON/HTTP")
    
    Rel(nats, taskProc, "Inscreve-se em tarefas", "Protocolo NATS")
    Rel(taskProc, featGen, "Invoca processamento", "gRPC/Protobuf")
    
    Rel(classifier, db, "Atualiza status de treinamento", "SQL")
```

### 2.3. Nível 3: Diagrama de Componentes - Processamento de Características

Este diagrama foca no complexo fluxo de trabalho de "Processamento de Características", demonstrando a interação entre o orquestrador Node.js e o trabalhador de IA em Python.

```mermaid
C4Component
    title Diagrama de Componentes - Processamento de Características e Treinamento

    Container_Boundary(profilefeatureservice, "Serviço de Características de Perfil") {
        Component(taskListener, "Ouvinte de Tarefas", "Node.js", "Ouve eventos 'generate_features' do NATS.")
        Component(grpcClient, "Cliente gRPC", "Node.js", "Serializa dados e chama o serviço Python.")
        
        Component(grpcServer, "Servidor gRPC", "Python", "Recebe caminhos de imagens e IDs de animais.")
        Component(imgProc, "Pré-processador de Imagens", "Python/OpenCV", "Aumenta imagens (rotação, ruído, corte).")
        Component(modelTrainer, "Treinador de Modelos", "Python/TensorFlow", "Ajusta um modelo base para o animal específico.")
        Component(modelStore, "Armazenamento de Modelos", "Sistema de Arquivos", "Salva os modelos .h5 serializados.")
    }

    Rel(taskListener, grpcClient, "Dispara")
    Rel(grpcClient, grpcServer, "Chamada gRPC")
    Rel(grpcServer, imgProc, "Processa Imagens")
    Rel(imgProc, modelTrainer, "Treina com dados aumentados")
    Rel(modelTrainer, modelStore, "Persiste Modelo")
```

## 3. Decisões Arquitetônicas e Expertise

### 3.1. Microsserviços Poliglotas
Escolhemos uma **arquitetura poliglota** para aproveitar os pontos fortes de diferentes ecossistemas:
- **Node.js (Hapi.js)**: Selecionado para o API Gateway e tarefas vinculadas a E/S devido ao seu loop de eventos não bloqueante e excelente manipulação de JSON. Gerencia eficientemente solicitações HTTP de alta concorrência e orquestra tarefas assíncronas.
- **Python**: O padrão de fato para Machine Learning. Usamos para o `PetClassifier` e `FeatureGenerator` para acessar bibliotecas como TensorFlow, Keras e OpenCV.
- **Comunicação**: Usamos **gRPC** para comunicação interna entre o processador Node.js e o gerador Python. Isso garante segurança de tipos (via Protobuf) e alto desempenho para as cargas de dados pesadas envolvidas no processamento de imagens, em comparação com JSON REST padrão.

### 3.2. Arquitetura Orientada a Eventos (NATS)
Para evitar que a API voltada para o usuário bloqueie durante operações pesadas de ML, implementamos uma **Arquitetura Orientada a Eventos** usando NATS.
- Quando um usuário envia fotos, a API reconhece a solicitação imediatamente e publica uma mensagem.
- O `TaskProcessor` consome essa mensagem assincronamente.
- Isso garante que a UI permaneça ágil mesmo se o sistema estiver treinando uma rede neural complexa em segundo plano.

### 3.3. A Estratégia de Modelo "Por Animal"
Como mencionado na introdução, classificadores de raça genéricos muitas vezes falham em distinguir entre dois Golden Retrievers. Nossa solução envolve **Transfer Learning**:
1.  Começamos com um modelo base pré-treinado (ex: MobileNet ou ResNet) que entende características gerais (bordas, formas, "cão-idade").
2.  Para cada animal registrado, criamos um "ramo" ou uma pequena camada superior personalizada.
3.  Usamos **Aumento de Dados** para gerar centenas de variações das fotos enviadas pelo usuário (mudanças de iluminação, rotações) para evitar overfitting no conjunto de dados limitado fornecido pelo usuário.
4.  Isso resulta em um modelo altamente especializado capaz de reconhecer *aquele cão específico* com alta confiança.

## 4. Descrições Detalhadas dos Serviços

### 4.1. Serviços de Animais (`petservices`)
O ponto de entrada principal para a aplicação. Lida com:
- **API**: API RESTful usando Hapi.js.
- **Dados**: Gerencia a persistência de dados usando Sequelize (MySQL).
- **Mensageria**: Publica eventos/tarefas para o NATS.
- **Processamento de Imagens**: Usa `sharp` para manipulação de imagens.

**Dependências Chave:** `@hapi/hapi`, `sequelize`, `nats`, `sharp`, `axios`.

### 4.2. Serviço Classificador de Animais (`petclassifierservice`)
Um serviço de ML dedicado para classificar imagens.
- **Endpoints**:
    - `POST /classification`: Prediz se uma imagem é um cão ou um gato.
    - `POST /markToRetrain`: Agenda uma imagem para retreinamento.
- **Stack**: Python, Pipenv.
- **Implantação**: Dockerizado.

### 4.3. Serviço de Características de Perfil (`profilefeatureservice`)
Responsável por extrair ou gerar características de perfis de animais assincronamente.

#### Processador de Tarefas (`taskprocessor`)
- Ouve tópicos do NATS para novas tarefas.
- Invoca o `featuregenerator` via gRPC.
- **Stack**: Node.js, `grpc`, `nats`.

#### Gerador de Características (`featuregenerator`)
- Um servidor gRPC que realiza o trabalho pesado de extração de características.
- **Stack**: Python, gRPC.
- **Implantação**: Dockerizado.

## 5. Stack Tecnológico

- **Linguagens**: Node.js (JavaScript), Python.
- **Frameworks Web**: Hapi.js (Node), Flask/Custom (Python).
- **Comunicação**: HTTP (REST), gRPC (Protobuf), NATS (Pub/Sub).
- **Banco de Dados**: MySQL.
- **Conteinerização**: Docker.
- **Gerenciamento de Processos**: PM2 (para serviços Node.js).
- **Gerenciadores de Pacotes**: `npm`/`yarn` (Node), `pipenv` (Python).

## 6. Configuração e Uso

### Pré-requisitos
- Docker e Docker Compose
- Node.js e npm/yarn
- Python 3 e pipenv
- Instância MySQL (configurada em arquivos `.env`)

### Executando o Sistema
O projeto inclui um script mestre para iniciar todos os serviços:

```bash
./startall.sh
```

Este script realiza o seguinte:
1. Remove objetos Docker não utilizados.
2. Inicia `profilefeatureservice` (Docker).
3. Inicia `petclassifierservice` (Docker).
4. Inicia `featuregenerator` (Docker).
5. Inicia `taskprocessor` (PM2).
6. Inicia `petservices` (PM2).

### Parando o Sistema
Para parar todos os serviços:

```bash
./stopall.sh
```

### Configuração
Cada serviço tem seu próprio arquivo `.env` (ou `.env.default`) que precisa ser configurado. Certifique-se de configurar o seguinte:
- **Credenciais do Banco de Dados**: Host, Usuário, Senha, Nome do BD.
- **URL do NATS**: Localização do servidor NATS.
- **URLs de Serviços**: Endpoints para comunicação entre serviços.

## 7. Notas Educacionais
- **Microsserviços**: Observe como o sistema é dividido por responsabilidade (API Web vs ML vs Tarefas em Segundo Plano).
- **Arquitetura Poliglota**: Note o uso da melhor ferramenta para o trabalho (Node.js para API pesada em E/S, Python para ML).
- **Processamento Assíncrono**: O uso do NATS permite que a API permaneça responsiva enquanto as tarefas pesadas são processadas em segundo plano.
