#!/usr/bin/env python3
"""
Export FX Animations to Game
Exports Aseprite FX animations as sprite sheets for Tiny Battle Arena
"""

import os
import subprocess
import sys
from pathlib import Path

# Configuration
ASEPRITE_PATH = "aseprite"
OUTPUT_DIR = "../public/images/fx"
SCALE = 2  # Scale factor for export

# FX Animation configurations
FX_ANIMATIONS = [
    {
        "name": "impact_sparks",
        "file": "fx_impact_sparks.aseprite",
        "description": "Impact sparks when weapons hit",
        "frames": 6,
        "duration": 100
    },
    {
        "name": "blood_splatter", 
        "file": "fx_blood_splatter.aseprite",
        "description": "Blood splatter effect",
        "frames": 5,
        "duration": 150
    },
    {
        "name": "magic_sparkle",
        "file": "fx_magic_sparkle.aseprite", 
        "description": "Magical sparkle effects",
        "frames": 8,
        "duration": 80
    },
    {
        "name": "smoke_cloud",
        "file": "fx_smoke_cloud.aseprite",
        "description": "Smoke cloud effects",
        "frames": 6,
        "duration": 200
    }
]

def check_aseprite():
    """Check if Aseprite is available"""
    try:
        result = subprocess.run([ASEPRITE_PATH, "--version"], 
                              capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✓ Found Aseprite: {result.stdout.strip()}")
            return True
        else:
            print("✗ Aseprite not found or not working")
            return False
    except FileNotFoundError:
        print("✗ Aseprite not found in PATH")
        return False

def create_output_directory():
    """Create output directory if it doesn't exist"""
    output_path = Path(OUTPUT_DIR)
    output_path.mkdir(parents=True, exist_ok=True)
    print(f"✓ Output directory: {output_path.absolute()}")
    return output_path

def export_animation(aseprite_file, output_name, scale=2):
    """Export Aseprite animation as sprite sheet"""
    if not os.path.exists(aseprite_file):
        print(f"✗ Animation file not found: {aseprite_file}")
        return False
    
    output_path = Path(OUTPUT_DIR) / f"{output_name}.png"
    
    # Export command
    cmd = [
        ASEPRITE_PATH,
        "--batch",
        aseprite_file,
        "--scale", str(scale),
        "--save-as", str(output_path)
    ]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✓ Exported: {output_name}.png")
            return True
        else:
            print(f"✗ Failed to export {output_name}: {result.stderr}")
            return False
    except Exception as e:
        print(f"✗ Error exporting {output_name}: {e}")
        return False

def create_fx_manifest():
    """Create a manifest file with FX animation metadata"""
    manifest = {
        "fx_animations": [],
        "metadata": {
            "version": "1.0.0",
            "game": "Tiny Battle Arena",
            "description": "FX Animation Pack"
        }
    }
    
    for fx in FX_ANIMATIONS:
        manifest["fx_animations"].append({
            "name": fx["name"],
            "file": f"{fx['name']}.png",
            "description": fx["description"],
            "frames": fx["frames"],
            "duration": fx["duration"],
            "scale": SCALE,
            "sprite_size": 64 * SCALE
        })
    
    # Write manifest
    manifest_path = Path(OUTPUT_DIR) / "fx_manifest.json"
    import json
    with open(manifest_path, 'w') as f:
        json.dump(manifest, f, indent=2)
    
    print(f"✓ Created manifest: {manifest_path}")
    return manifest

def create_typescript_definitions():
    """Create TypeScript definitions for FX animations"""
    ts_content = """// FX Animation Types for Tiny Battle Arena
// Auto-generated from fx_manifest.json

export interface FXAnimation {
  name: string;
  file: string;
  description: string;
  frames: number;
  duration: number;
  scale: number;
  spriteSize: number;
}

export interface FXManifest {
  fx_animations: FXAnimation[];
  metadata: {
    version: string;
    game: string;
    description: string;
  };
}

export const FX_ANIMATIONS = {
"""
    
    for fx in FX_ANIMATIONS:
        ts_content += f"""  {fx['name'].upper()}: {{
    name: "{fx['name']}",
    file: "{fx['name']}.png",
    description: "{fx['description']}",
    frames: {fx['frames']},
    duration: {fx['duration']},
    scale: {SCALE},
    spriteSize: {64 * SCALE}
  }},
"""
    
    ts_content += """} as const;

export type FXAnimationName = keyof typeof FX_ANIMATIONS;

// Helper function to get FX animation data
export function getFXAnimation(name: FXAnimationName): FXAnimation {
  return FX_ANIMATIONS[name];
}

// Helper function to get all FX animations
export function getAllFXAnimations(): FXAnimation[] {
  return Object.values(FX_ANIMATIONS);
}
"""
    
    # Write TypeScript definitions
    ts_path = Path(OUTPUT_DIR) / "fx_types.ts"
    with open(ts_path, 'w') as f:
        f.write(ts_content)
    
    print(f"✓ Created TypeScript definitions: {ts_path}")

def main():
    """Main export function"""
    print("🎬 Exporting FX Animations for Tiny Battle Arena")
    print("=" * 50)
    
    # Check Aseprite
    if not check_aseprite():
        print("\nPlease install Aseprite and add it to your PATH")
        print("Download from: https://www.aseprite.org/")
        return False
    
    # Create output directory
    output_dir = create_output_directory()
    
    print(f"\n📁 Working directory: {os.getcwd()}")
    print(f"📁 Output directory: {output_dir.absolute()}")
    print()
    
    # Export each animation
    success_count = 0
    for fx in FX_ANIMATIONS:
        print(f"🎨 Exporting {fx['name']}...")
        if export_animation(fx['file'], fx['name'], SCALE):
            success_count += 1
        print()
    
    # Create manifest and TypeScript definitions
    if success_count > 0:
        create_fx_manifest()
        create_typescript_definitions()
    
    # Summary
    print("=" * 50)
    print(f"✅ Export complete: {success_count}/{len(FX_ANIMATIONS)} animations exported")
    
    if success_count > 0:
        print(f"\n📁 Files created in: {output_dir.absolute()}")
        print("📄 fx_manifest.json - Animation metadata")
        print("📄 fx_types.ts - TypeScript definitions")
        for fx in FX_ANIMATIONS:
            print(f"🖼️  {fx['name']}.png - Sprite sheet")
        
        print(f"\n🎮 Integration:")
        print(f"1. Copy the PNG files to your game's assets")
        print(f"2. Import fx_types.ts for TypeScript support")
        print(f"3. Use the animation data in your Phaser scenes")
    
    return success_count == len(FX_ANIMATIONS)

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
