# BLUE Hybrid - Setup Guide

## 🚀 Quick Setup

### Prerequisites
- Windows 10/11 with WSL2 enabled
- Docker Desktop installed
- At least 100GB free space on G drive
- AMD RX 6600 or similar GPU

### One-Command Setup
```bash
# Clone and setup
cd G:\dev
git clone [repository-url] blue-hybrid
cd blue-hybrid

# Run setup script
npm run setup

# Start development
npm run dev
```

### Manual Setup Steps

1. **WSL2 Installation**
   ```bash
   wsl --install Ubuntu-22.04
   ```

2. **Move WSL to G Drive**
   ```bash
   # Export current installation
   wsl --export Ubuntu G:\WSL\ubuntu-backup.tar
   # Unregister old installation
   wsl --unregister Ubuntu
   # Import to G drive
   wsl --import Ubuntu-Hybrid G:\WSL\Ubuntu-Hybrid G:\WSL\ubuntu-backup.tar
   ```

3. **Install Development Tools**
   ```bash
   # Inside WSL2
   bash G:\dev\blue-hybrid\scripts\setup-tools-gdrive.sh
   ```

4. **Start Application**
   ```bash
   # Docker Compose
   docker-compose up -d
   
   # Or local development
   npm run dev
   ```

## 📁 Directory Structure

```
G:\dev\blue-hybrid\          # Main application
G:\dev\tools\               # All development tools
G:\dev\obsidian-vault\       # Documentation
G:\dev\data\                # Databases and storage
```

## 🔧 Configuration

### Environment Variables
- `CHROME_DATA_DIR`: Chrome profiles location
- `GPU_ENABLED`: Enable AMD GPU acceleration
- `NODE_ENV`: Development or production

### GPU Setup
1. Install AMD ROCm drivers
2. Enable GPU passthrough in Docker
3. Configure Chrome to use GPU acceleration

## 📖 Usage

1. **Upload Photos**: Drag and drop 2-5 product photos
2. **Process**: Click "Analyze" to run hybrid AI
3. **Review**: Edit extracted information
4. **Save**: Store results in local database

## 🛠 Troubleshooting

### Chrome Issues
- Clear profiles: `rm -rf ../tools/chrome/profiles/*`
- Reinstall: `docker-compose down && docker-compose up --build`

### WSL2 Issues
- Restart: `wsl --shutdown && wsl -d Ubuntu-Hybrid`
- Check GPU: `lspci | grep -i vga`

### Memory Issues
- Increase WSL RAM: Edit `.wslconfig`
- Clear cache: `npm run clean-cache`

## 📚 Documentation

Live documentation maintained in Obsidian vault:
- `G:\dev\obsidian-vault\README.md`
- `G:\dev\obsidian-vault\OPERATION-MANUAL.md`
- `G:\dev\obsidian-vault\CHANGELOG.md`