# HMI Editor

A lightweight industrial drawing (HMI) viewer and editor built with Angular.
It loads an SVG plant diagram, allows interaction with elements, device search, and real-time preview mode with status-based coloring.

## Development server

To start a local development server, run:

```bash
npm start
```

This command runs both services simultaneously:

Angular application (ng serve)
Mock API server for devices.json

using concurrently.

Therefore, there is no need to start the backend or mock server separately.

## Architecture Decisions

1. Facade Pattern

This project uses the Facade Pattern to separate concerns between the UI and business logic.

All logic related to:

application state management
device selection and tracking
search flow and autocomplete behavior
preview mode coordination

is encapsulated inside a dedicated facade layer.

This ensures that Angular components remain presentational only, focusing solely on UI rendering and user interaction, while all business logic is centralized and reusable.

2. Core HTTP Base Service

A reusable BaseHttpService has been implemented in the core layer to abstract common HTTP-related logic such as:

API communication handling
response mapping and transformation

This separation ensures that feature modules remain independent of low-level HTTP concerns.

Benefits of this approach:

Reduces code duplication across feature services
Improves consistency in API handling
Simplifies the addition of new features and data sources
Enforces a clear separation between infrastructure and feature logic

## AI Usage Disclosure

AI tools were used as a development aid during this project to improve productivity and explore implementation options.

They were specifically used for:

supporting SVG manipulation patterns with D3.js

refining code structure and edge-case handling strategies

assisting with README writing and documentation structure

All architectural decisions, final implementation details, and trade-offs were reviewed, adapted, and validated manually to ensure alignment with the project requirements.

AI was used as a supporting tool, not as an autonomous solution generator.
