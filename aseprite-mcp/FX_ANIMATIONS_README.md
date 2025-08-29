# 🎬 FX Animations for Tiny Battle Arena

This directory contains Aseprite-generated FX animations for your Viking battle game. These animations provide visual feedback for combat actions and enhance the game's visual appeal.

## 📁 Files Overview

### Animation Scripts
- `fx_impact_sparks.lua` - Impact sparks when weapons hit (6 frames, 100ms each)
- `fx_blood_splatter.lua` - Blood splatter effects (5 frames, 150ms each)
- `fx_magic_sparkle.lua` - Magical sparkle effects (8 frames, 80ms each)
- `fx_smoke_cloud.lua` - Smoke cloud effects (6 frames, 200ms each)

### Export Scripts
- `create_fx_animations.bat` - Windows batch script to create all animations
- `export_fx_to_game.py` - Python script to export animations as sprite sheets

## 🚀 Quick Start

### Prerequisites
1. **Aseprite** - Download from [aseprite.org](https://www.aseprite.org/)
2. **Python 3.7+** (for export script)
3. **Windows** (for batch script) or **Cross-platform** (for Python script)

### Method 1: Using Batch Script (Windows)
```bash
cd aseprite-mcp
create_fx_animations.bat
```

### Method 2: Using Python Script (Cross-platform)
```bash
cd aseprite-mcp
python export_fx_to_game.py
```

## 🎨 Animation Details

### 1. Impact Sparks (`fx_impact_sparks`)
- **Purpose**: Visual feedback when weapons hit targets
- **Frames**: 6 frames
- **Duration**: 100ms per frame (600ms total)
- **Colors**: White → Yellow → Orange → Red → Gray
- **Use Case**: Weapon impacts, shield blocks, armor hits

### 2. Blood Splatter (`fx_blood_splatter`)
- **Purpose**: Gore effects for realistic combat
- **Frames**: 5 frames
- **Duration**: 150ms per frame (750ms total)
- **Colors**: Pure red → Bright red → Dark red → Dried red
- **Use Case**: Successful hits, critical strikes, finishing moves

### 3. Magic Sparkle (`fx_magic_sparkle`)
- **Purpose**: Magical and special ability effects
- **Frames**: 8 frames
- **Duration**: 80ms per frame (640ms total)
- **Colors**: White → Yellow → Cyan → Magenta → Green → Light blue
- **Use Case**: Magic spells, special abilities, power-ups

### 4. Smoke Cloud (`fx_smoke_cloud`)
- **Purpose**: Environmental and atmospheric effects
- **Frames**: 6 frames
- **Duration**: 200ms per frame (1200ms total)
- **Colors**: Light gray → Medium gray → Dark gray
- **Use Case**: Explosions, fire effects, atmospheric ambiance

## 🎮 Integration with Your Game

### 1. Import FX Types
```typescript
import { FX_ANIMATIONS, getFXAnimation, FXAnimationName } from './fx_types';
```

### 2. Load FX Animations in Phaser
```typescript
// In your game scene
preload() {
  // Load FX sprite sheets
  this.load.spritesheet('fx-impact-sparks', 'images/fx/impact_sparks.png', {
    frameWidth: 128,  // 64 * 2 (scale)
    frameHeight: 128
  });
  
  this.load.spritesheet('fx-blood-splatter', 'images/fx/blood_splatter.png', {
    frameWidth: 128,
    frameHeight: 128
  });
  
  // ... load other FX
}

create() {
  // Create FX animations
  this.anims.create({
    key: 'fx-impact-sparks',
    frames: this.anims.generateFrameNumbers('fx-impact-sparks'),
    frameRate: 10,  // 100ms per frame = 10 FPS
    repeat: 0
  });
  
  // ... create other animations
}
```

### 3. Play FX Animations
```typescript
// Play impact sparks at a specific position
playFXAnimation(scene: Phaser.Scene, fxName: FXAnimationName, x: number, y: number) {
  const fxData = getFXAnimation(fxName);
  const sprite = scene.add.sprite(x, y, `fx-${fxData.name}`);
  
  sprite.play(`fx-${fxData.name}`);
  sprite.once('animationcomplete', () => {
    sprite.destroy();
  });
}

// Usage examples
playFXAnimation(this, 'IMPACT_SPARKS', 400, 300);  // Weapon hit
playFXAnimation(this, 'BLOOD_SPLATTER', 450, 280);  // Blood effect
playFXAnimation(this, 'MAGIC_SPARKLE', 350, 320);   // Magic spell
playFXAnimation(this, 'SMOKE_CLOUD', 500, 250);     // Explosion
```

## 🔧 Customization

### Modifying Animation Colors
Edit the color arrays in the Lua scripts:
```lua
local colors = {
    {r=255, g=255, b=255}, -- White
    {r=255, g=255, b=0},   -- Yellow
    -- Add your custom colors here
}
```

### Adjusting Frame Duration
Change the duration in the Lua scripts:
```lua
-- Set frame duration (100ms per frame)
for i = 1, 6 do
    spr.frames[i].duration = 100  -- Adjust this value
end
```

### Scaling Animations
Modify the scale factor in `export_fx_to_game.py`:
```python
SCALE = 2  # Change this to 1, 3, 4, etc.
```

## 📊 Performance Considerations

- **Memory**: Each 64x64 animation at 2x scale uses ~32KB per frame
- **Rendering**: FX animations are typically short-lived and don't impact performance significantly
- **Optimization**: Consider using object pooling for frequently used effects
- **Layering**: Place FX sprites on appropriate layers to avoid z-index issues

## 🎯 Best Practices

1. **Timing**: Sync FX animations with game events (hits, spells, etc.)
2. **Positioning**: Center FX sprites on impact points or character positions
3. **Layering**: Use different layers for different types of effects
4. **Cleanup**: Always destroy FX sprites after animation completes
5. **Variety**: Mix different FX types for visual variety

## 🔄 Workflow

1. **Create**: Use Aseprite to create/modify animations
2. **Export**: Run the export script to generate sprite sheets
3. **Import**: Load the sprite sheets in your Phaser game
4. **Integrate**: Use the TypeScript helpers to play animations
5. **Test**: Verify timing and positioning in your game

## 🐛 Troubleshooting

### Aseprite Not Found
```
Error: Aseprite not found in PATH
```
**Solution**: Install Aseprite and add it to your system PATH

### Export Failures
```
Failed to export animation
```
**Solution**: Check that the .aseprite files exist and Aseprite can read them

### Performance Issues
**Solution**: 
- Reduce animation frame count
- Lower the scale factor
- Use object pooling for frequently used effects

## 📝 License

These FX animations are created specifically for Tiny Battle Arena. Feel free to modify and use them in your project.

## 🤝 Contributing

To add new FX animations:
1. Create a new Lua script following the existing pattern
2. Add the animation to the `FX_ANIMATIONS` array in `export_fx_to_game.py`
3. Test the export process
4. Update this README with the new animation details

---

**Happy animating! 🎬⚔️**
