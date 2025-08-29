# Aseprite MCP Server for Tiny Battle Arena

This MCP server provides programmatic access to Aseprite for generating Viking sprites for the Tiny Battle Arena project.

## 🚀 Quick Setup

### 1. Install Aseprite
- Download from: https://www.aseprite.org/
- Or get from Steam: Search for "Aseprite"

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure MCP Server
The MCP server is already configured in `.cursor/mcp.json`. Make sure Aseprite is in your PATH or update the `ASEPRITE_PATH` environment variable.

### 4. Test the Setup
```bash
python test_aseprite.py
```

## 🎨 Available Tools

### `create_canvas`
Create a new Aseprite canvas with specified dimensions.

**Parameters:**
- `width` (integer): Canvas width
- `height` (integer): Canvas height  
- `filename` (string): Output filename

### `draw_rectangle`
Draw a rectangle on the canvas.

**Parameters:**
- `filename` (string): Aseprite file
- `x` (integer): X position
- `y` (integer): Y position
- `width` (integer): Rectangle width
- `height` (integer): Rectangle height
- `color` (string): Hex color code
- `fill` (boolean): Fill rectangle (optional)

### `export_sprite`
Export sprite as PNG.

**Parameters:**
- `filename` (string): Aseprite file
- `output_path` (string): Output PNG path
- `scale` (number): Export scale (optional, default: 1.0)

### `apply_palette`
Apply a palette to the sprite.

**Parameters:**
- `filename` (string): Aseprite file
- `palette_name` (string): Palette name

## 🎮 Usage Examples

### Generate a Viking Sprite
```python
# Create 48x48 canvas
await create_canvas(48, 48, "viking_idle.aseprite")

# Draw Viking body (brown)
await draw_rectangle("viking_idle.aseprite", 8, 8, 32, 32, "8B4513", fill=True)

# Draw Viking head (gold)
await draw_rectangle("viking_idle.aseprite", 16, 4, 16, 16, "FFD700", fill=True)

# Export as PNG
await export_sprite("viking_idle.aseprite", "assets/viking_idle.png", scale=2.0)
```

### Generate Weapon Sprites
```python
# Create axe sprite
await create_canvas(32, 32, "weapon_axe.aseprite")
await draw_rectangle("weapon_axe.aseprite", 8, 4, 16, 8, "696969", fill=True)  # Blade
await draw_rectangle("weapon_axe.aseprite", 12, 12, 8, 16, "8B4513", fill=True)  # Handle
await export_sprite("weapon_axe.aseprite", "assets/weapons/axe.png", scale=2.0)
```

## 🔧 Configuration

### Environment Variables
- `ASEPRITE_PATH`: Path to Aseprite executable (default: "aseprite")

### File Structure
```
aseprite-mcp/
├── aseprite_mcp.py      # Main MCP server
├── requirements.txt     # Python dependencies
├── test_aseprite.py    # Test script
└── README.md           # This file
```

## 🎯 Integration with Tiny Battle Arena

The Aseprite MCP server can be used to:

1. **Generate Viking sprites** based on traits from inscription IDs
2. **Create weapon sprites** for the 20 different weapons
3. **Generate effect sprites** for battle animations
4. **Apply palettes** for consistent visual style

### Example Integration
```typescript
// In your game code
const vikingTraits = await getVikingTraits(inscriptionId);
await generateVikingSprites(vikingTraits);
```

## 🚨 Troubleshooting

### Aseprite not found
- Make sure Aseprite is installed and in your PATH
- Or set the `ASEPRITE_PATH` environment variable

### Permission errors
- Ensure the output directories exist and are writable
- Check file permissions

### Memory issues
- Reduce canvas size for large sprites
- Close other applications using Aseprite

## 📝 Notes

- The server uses Aseprite's command-line interface
- Generated files are saved in the current working directory
- Temporary script files are automatically cleaned up
- Maximum canvas size is 10000x10000 pixels

## 🎨 Color Palette

Common colors used in Viking sprites:
- `8B4513` - Saddle Brown (skin)
- `FFD700` - Gold (armor/headwear)
- `696969` - Dim Gray (weapons)
- `8B0000` - Dark Red (blood)
- `006400` - Dark Green (clothing)
