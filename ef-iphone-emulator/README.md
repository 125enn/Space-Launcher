# EF iPhone Emulator

EF iPhone Emulator is a Windows desktop simulator with an iPhone-inspired interface. It includes an interactive lock screen, Home Screen, Dynamic Island, Control Centre, Settings, Phone, Messages, Photos, Camera preview, Safari-style browser launcher, Music, and Calculator.

## Build on Windows

Requirements: Node.js 22+ and an internet connection.

\`\`\`powershell
cd ef-iphone-emulator
npm install
npm test
npm run check
npm run dist:win
\`\`\`

The Windows installer is written to \`dist/EF iPhone Emulator Setup 1.0.0.exe\`.

## Important

This is a visual and interaction simulator, not Apple's iOS operating system or an iOS virtual machine. It cannot install or run genuine iPhone apps, access Apple services, or reproduce iOS security/hardware. The Camera screen can request access to the Windows webcam.