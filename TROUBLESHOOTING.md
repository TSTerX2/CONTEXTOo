# Troubleshooting Build Issues

## Common Build Problems and Solutions

### Problem 1: better-sqlite3 Native Dependency Fails to Build

**Symptoms:**
```
gyp ERR! build error
gyp ERR! stack Error: `make` failed with exit code: 2
```

**Solutions:**

#### For Windows:
```bash
# Install Windows Build Tools
npm install --global windows-build-tools

# Or install Visual Studio Build Tools manually
# Download from: https://visualstudio.microsoft.com/downloads/
# Select "Desktop development with C++"
```

#### For macOS:
```bash
# Install Xcode Command Line Tools
xcode-select --install
```

#### For Linux (Ubuntu/Debian):
```bash
sudo apt-get update
sudo apt-get install build-essential python3
```

#### For Linux (Fedora/RHEL):
```bash
sudo dnf install gcc-c++ make python3
```

### Problem 2: Node Version Incompatibility

**Solution:**
Make sure you're using Node.js v16 or higher:
```bash
node --version  # Should be v16.x or higher

# If you need to upgrade, use nvm:
nvm install 20
nvm use 20
```

### Problem 3: npm Install Fails

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Problem 4: Permission Errors

**Solution:**
```bash
# On macOS/Linux, don't use sudo with npm
# Instead, fix npm permissions:
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
export PATH=~/.npm-global/bin:$PATH

# Then reinstall
npm install
```

### Problem 5: Alternative - Use Prebuilt Binaries

If you continue having issues with better-sqlite3, you can try:

```bash
# Use the prebuild option
npm install better-sqlite3 --build-from-source=false
```

### Problem 6: Run Without Database (Fallback)

If all else fails, you can run the game in static mode without the database:

1. **Option A: Python Server**
   ```bash
   python3 -m http.server 8080
   # Then open http://localhost:8080
   ```

2. **Option B: Node http-server**
   ```bash
   npx http-server -p 8080
   # Then open http://localhost:8080
   ```

3. **Option C: Just open in browser**
   - Simply double-click `index.html` to open in your browser
   - The game will use localStorage instead of SQLite

## Still Having Issues?

Please provide the following information:

1. **Operating System:** (Windows 10/11, macOS, Linux distribution)
2. **Node Version:** Run `node --version`
3. **npm Version:** Run `npm --version`
4. **Error Message:** Full error output from `npm install`

Example:
```bash
# Get system info
node --version
npm --version
npm install > build-error.log 2>&1
```

Then share the contents of `build-error.log`.

## Quick Start (No Build Required)

If you just want to play the game quickly:

1. Open `index.html` directly in a web browser
2. The game works without building - it just won't have persistent database storage
3. Your scores will be saved in browser localStorage instead
