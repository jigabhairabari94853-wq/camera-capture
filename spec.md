# Camera Capture

## Current State
New project with no existing application files.

## Requested Changes (Diff)

### Add
- Live camera preview using the camera component
- Capture photo button that takes a snapshot from the camera feed
- Save/download captured photo to the user's device

### Modify
- Nothing (new project)

### Remove
- Nothing

## Implementation Plan
1. Select `camera` Caffeine component
2. Generate minimal Motoko backend
3. Build frontend with:
   - Live camera feed using the camera hook/component
   - Shutter/capture button
   - On capture: show preview of the captured photo
   - Save to device button that triggers a file download (JPEG)
