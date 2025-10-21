# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **PowerApps Component Framework (PCF)** control for Microsoft Dynamics 365 / Model-Driven PowerApps that enables multi-file uploads. The control allows users to upload multiple files simultaneously via drag-and-drop or file browser, storing them as annotations (notes) in Dynamics 365.

**Control Details:**
- Namespace: `dksk`
- Control Name: `_fileuploader`
- Version: 0.0.24
- Type: Standard PCF Control

## Development Commands

### Build and Development

```bash
# Navigate to the uploader directory first
cd MultiFilesUploader/uploader

# Install dependencies
npm install

# Build the control
npm run build

# Clean build artifacts
npm run clean

# Rebuild (clean + build)
npm run rebuild

# Start test harness for local development
npm start
```

### Solution Packaging

The control is packaged as a Dynamics 365 solution using MSBuild:

```bash
# Build the solution (from uploader/Solution/uploader directory)
msbuild /t:build /restore

# The packaged solution will be output to:
# uploader/Solution/uploader/bin/Debug/uploader.zip (Debug)
# uploader/Solution/uploader/bin/Release/uploader.zip (Release)
```

## Architecture

### Project Structure

```
uploader/
├── uploader2/                    # PCF control source
│   ├── index.ts                  # Main control implementation
│   ├── ControlManifest.Input.xml # PCF manifest definition
│   ├── css/uploader2.css         # Control styling
│   ├── strings/                  # Localization resources
│   └── img/preview.png           # Preview image
├── Solution/uploader/            # CDS solution project
│   ├── uploader.cdsproj          # Solution project file
│   └── src/Other/                # Solution metadata
├── package.json                  # NPM dependencies
├── tsconfig.json                 # TypeScript configuration
├── pcfconfig.json                # PCF output configuration
└── uploader2.pcfproj             # MSBuild project file
```

### Key Components

**index.ts (uploader2/index.ts)** - Main control implementation:
- `uploader` class implements `ComponentFramework.StandardControl<IInputs, IOutputs>`
- `init()`: Creates the UI (file browser button, drag-drop zone, upload/reset buttons)
- `handleBrowse()`: Handles file selection from browser or drag-drop
- `handleUpload()`: Processes selected files and uploads them as annotations
- `addAttachments()`: Creates annotation records via Dynamics 365 Web API
- `toBase64String()`: Converts files to base64 for storage

**ControlManifest.Input.xml** - PCF manifest:
- Defines control metadata and property bindings
- Requires a `SingleLine.Text` field binding (`uploaderField`)
- Declares required features: `Utility`, `WebAPI`

**uploader2.css** - Styling:
- Two-column layout: left panel (buttons) and right panel (drop zone)
- Responsive flexbox-based design
- Dashed border drop zone with watermark text

### Data Flow

1. **File Selection**: User selects files via button or drag-drop
2. **File Storage**: Files stored in `Files: FileNode[]` array
3. **Base64 Conversion**: Each file converted to base64 using FileReader API
4. **Annotation Creation**: For each file, create annotation record with:
   - `documentbody`: base64 file content
   - `filename`: original filename
   - `mimetype`: file MIME type
   - `objectid_[entityname]@odata.bind`: link to parent record
5. **Web API Call**: `context.webAPI.createRecord("annotation", notesEntity)`

### Entity Relationship

The control retrieves the current entity context from:
```typescript
this.entityReference = new EntityReference(
  (<any>context).page.entityTypeName,
  (<any>context).page.entityId
);
```

Files are linked to the parent record via the `objectid` lookup field on the annotation entity.

### Collection Name Logic

The `CollectionNameFromLogicalName()` function pluralizes entity names for Web API calls:
- If entity name doesn't end with 's': append 's'
- If entity name ends with 's': replace with 'ies'

**Note**: This simple logic may not handle all entity names correctly (e.g., custom entities with irregular pluralization).

## Development Notes

### TypeScript Configuration

- Extends base PCF TypeScript config: `pcf-scripts/tsconfig_base.json`
- Type roots include `@types` packages for PCF framework types

### Dependencies

- `@types/powerapps-component-framework`: PCF type definitions
- `pcf-scripts`: Build tooling for PCF controls
- `pcf-start`: Test harness for local development

### Error Handling

The control displays generic error message "Unable to uploaded video!!" for all upload failures (not just videos). Check browser console for detailed error messages when troubleshooting.

### Debugging

The code contains `debugger` statements at lines 157 and 183 in index.ts for breakpoint debugging during upload operations.

## Installation and Deployment

1. Build the solution using MSBuild
2. Import the managed solution (`uploader.zip`) into Dynamics 365
3. Add the `_fileuploader` control to any form field (Single Line Text)
4. Ensure the target entity has Notes enabled

See USAGE_GUIDE.md for detailed installation and configuration instructions.

## Known Limitations

- Files must be uploaded to saved records (entity must have an ID)
- Collection name pluralization may fail for custom entities with irregular names
- Error messages are not user-friendly (generic "Unable to uploaded video!!")
- No file type or size validation in the control (relies on Dynamics 365 limits)
- No progress indication for large file uploads
