# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.0] - 2025-11-21

### Added
- **Documentation**: Comprehensive project documentation created in English (`PROJECT_DOCUMENTATION.md`).
- **Translations**: Added Spanish (`docs/es`) and Portuguese (`docs/pt`) translations of the documentation.
- **Architecture**: Added C4 Model diagrams (Context, Container, Component) to explain system architecture.
- **License**: Added MIT License (`LICENSE`) for educational use.
- **README**: Created a detailed `README.md` with project overview, quick start guide, and architecture diagrams.

### Changed
- **Metadata**: Updated `package.json` files in `petservices`, `petsamplesgen`, and `taskprocessor` to include **Leandro Lezcano** as co-author/owner.
- **Docs**: Clarified the project motivation (Lost & Found pets) and the technical reasoning behind "per-pet" neural network models.

## [1.2.5] - 2020-10-15
### Added
- Initial implementation of `petservices` API.
- Basic `petclassifierservice` with TensorFlow.
- NATS integration for async task processing.
