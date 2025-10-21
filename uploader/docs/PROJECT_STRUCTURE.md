# Project Structure

This document describes the organized structure of the Multi-File Uploader PCF control.

## Directory Structure

```
uploader/
├── uploader2/                    # Main PCF control source
│   ├── components/               # UI Components (separated by concern)
│   │   ├── FileList/
│   │   │   ├── FileItem.ts       # Individual file item rendering
│   │   │   └── FileListManager.ts # File list state management
│   │   ├── DropZone/
│   │   │   └── DropZoneManager.ts # Drag & drop functionality
│   │   ├── Notifications/
│   │   │   └── NotificationManager.ts # Toast notifications
│   │   └── index.ts              # Component exports
│   ├── services/                 # Business Logic & API Services
│   │   ├── FileUploadService.ts  # File upload orchestration
│   │   ├── WebAPIService.ts      # Dynamics 365 Web API wrapper
│   │   └── index.ts              # Service exports
│   ├── utils/                    # Utility Functions
│   │   ├── fileUtils.ts          # File handling utilities
│   │   ├── formatters.ts         # Formatting functions (size, errors)
│   │   ├── validators.ts         # Validation functions
│   │   ├── entityUtils.ts        # D365 entity utilities
│   │   └── index.ts              # Utility exports
│   ├── types/                    # TypeScript Type Definitions
│   │   ├── UploadStatus.ts       # Upload status enum
│   │   ├── EntityReference.ts    # Entity reference class
│   │   ├── FileNode.ts           # File node interface
│   │   ├── AttachedFile.ts       # Attached file class
│   │   └── index.ts              # Type exports
│   ├── assets/                   # Static Assets
│   │   ├── styles/
│   │   │   └── main.css          # Main stylesheet
│   │   ├── images/
│   │   │   └── preview.png       # Control preview image
│   │   └── locales/
│   │       └── uploader2.1033.resx # Localization resources
│   ├── generated/                # PCF Generated Files (auto-generated)
│   │   ├── ManifestTypes.ts
│   │   └── ManifestTypes.d.ts
│   ├── index.ts                  # Main control entry point
│   └── ControlManifest.Input.xml # PCF manifest definition
├── tests/                        # Test Files
│   ├── unit/                     # Unit tests (to be organized)
│   ├── integration/              # Integration tests
│   └── uploader.test.ts          # Main test file
├── Solution/                     # Dynamics 365 Solution
│   └── uploader/
│       ├── uploader.cdsproj      # Solution project file
│       └── src/                  # Solution metadata
├── config/                       # Configuration Files (archived)
│   ├── jest.config.js
│   ├── tsconfig.json
│   ├── .eslintrc.js
│   └── pcfconfig.json
├── docs/                         # Documentation
│   ├── PROJECT_STRUCTURE.md      # This file
│   ├── USAGE_GUIDE.md            # Usage instructions
│   └── CLAUDE.md                 # Claude Code guidance
├── .gitignore                    # Git ignore rules
├── .eslintrc.js                  # ESLint configuration
├── .npmrc                        # NPM configuration
├── .nvmrc                        # Node version specification
├── jest.config.js                # Jest test configuration
├── tsconfig.json                 # TypeScript configuration
├── pcfconfig.json                # PCF configuration
├── package.json                  # NPM dependencies & scripts
├── package-lock.json             # Locked dependency versions
└── README.md                     # Project README

```

## Architecture Overview

### Component-Based Architecture

The project follows a **component-based architecture** with clear separation of concerns:

1. **Components** (`uploader2/components/`)
   - Self-contained UI components
   - Each component manages its own state and rendering
   - Components communicate via callbacks

2. **Services** (`uploader2/services/`)
   - Business logic and API interactions
   - Stateless service classes
   - WebAPI abstraction layer

3. **Utils** (`uploader2/utils/`)
   - Pure functions for common operations
   - No side effects
   - Easily testable

4. **Types** (`uploader2/types/`)
   - TypeScript interfaces and types
   - Enums for constants
   - Shared type definitions

### Data Flow

```
User Action
    ↓
Component Event Handler
    ↓
Component Manager (FileListManager, etc.)
    ↓
Service Layer (FileUploadService)
    ↓
WebAPI Service
    ↓
Dynamics 365 Web API
    ↓
Callback → Component Update → UI Refresh
```

## Key Files

### Main Control (`uploader2/index.ts`)
- Entry point for the PCF control
- Orchestrates all components and services
- Implements PCF lifecycle methods (`init`, `updateView`, `getOutputs`, `destroy`)

### Components

**FileListManager** (`components/FileList/FileListManager.ts`)
- Manages the list of selected files
- Handles file addition, removal, and status updates
- Provides methods to query files by status

**FileItem** (`components/FileList/FileItem.ts`)
- Renders individual file items in the list
- Updates file status display (pending, uploading, completed, failed)
- Handles progress bars and status icons

**DropZoneManager** (`components/DropZone/DropZoneManager.ts`)
- Manages drag-and-drop functionality
- Handles drag events (dragover, dragleave, drop)
- Extracts files from drop events

**NotificationManager** (`components/Notifications/NotificationManager.ts`)
- Displays toast notifications
- Supports different notification types (success, error, warning, info)
- Auto-dismisses notifications after timeout

### Services

**FileUploadService** (`services/FileUploadService.ts`)
- Orchestrates file upload process
- Converts files to base64
- Manages upload progress simulation
- Coordinates with WebAPIService

**WebAPIService** (`services/WebAPIService.ts`)
- Wraps Dynamics 365 Web API calls
- Creates annotation records
- Handles entity references and collection names

### Utilities

**fileUtils.ts** - File handling (base64 conversion, DOM helpers)
**formatters.ts** - Formatting functions (file size, error messages)
**validators.ts** - Validation functions (file list, file size)
**entityUtils.ts** - D365 entity utilities (collection name pluralization)

## Build Process

1. **TypeScript Compilation**: `tsconfig.json` → `.ts` files compiled
2. **Webpack Bundling**: All modules bundled into `bundle.js`
3. **PCF Build**: `pcf-scripts build` creates PCF control package
4. **Solution Packaging**: MSBuild packages into `uploader.zip`

## Testing Strategy

- **Unit Tests**: Test individual components, services, and utilities
- **Integration Tests**: Test component interactions
- **E2E Tests**: Test full upload workflow

## Configuration Files

- **tsconfig.json**: TypeScript compiler options
- **.eslintrc.js**: ESLint rules for code quality
- **jest.config.js**: Jest testing configuration
- **pcfconfig.json**: PCF control configuration
- **.npmrc**: NPM behavior settings
- **.nvmrc**: Node version requirement (18.20.5)

## Development Workflow

1. Make changes in `uploader2/` directory
2. Run `npm run build` to compile and test
3. Run `npm test` to execute tests
4. Use `npm run lint` to check code quality
5. Build solution with `dotnet build Solution/uploader/uploader.cdsproj`

## Benefits of This Structure

1. **Maintainability**: Clear separation of concerns makes code easier to understand and modify
2. **Testability**: Isolated components and services are easier to unit test
3. **Scalability**: Easy to add new components or services
4. **Reusability**: Components and utilities can be reused across projects
5. **Type Safety**: Strong typing with TypeScript prevents many common errors
6. **Code Quality**: ESLint and TypeScript strict mode enforce best practices
