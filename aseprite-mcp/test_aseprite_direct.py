#!/usr/bin/env python3
"""
Direct test script for Aseprite CLI functionality
"""

import subprocess
import os
import tempfile

# Aseprite path
ASEPRITE_PATH = "D:/Asperite/Aseprite-v1.3.14.4-x64/Aseprite.exe"

def test_aseprite_cli():
    """Test Aseprite CLI functionality directly"""
    
    print("🧪 Testing Aseprite CLI directly...")
    
    try:
        # Test 1: Create a new sprite using Lua script
        print("1. Creating test sprite...")
        
        # Create a temporary Lua script
        script_content = """
        local spr = Sprite(32, 32)
        spr:saveAs("test_sprite.aseprite")
        app.exit()
        """
        
        with open("temp_create.lua", 'w') as f:
            f.write(script_content)
        
        # Run Aseprite with the script
        cmd = [ASEPRITE_PATH, "--batch", "--script", "temp_create.lua"]
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            print("   ✅ Created test sprite successfully")
        else:
            print(f"   ❌ Failed to create sprite: {result.stderr}")
            return False
        
        # Clean up
        os.remove("temp_create.lua")
        
        # Test 2: Draw a rectangle using Lua script
        print("2. Drawing rectangle...")
        
        script_content = """
        local spr = app.open("test_sprite.aseprite")
        if spr then
            local cel = spr.cels[1]
            if cel then
                local image = cel.image
                local color = Color{r=139, g=69, b=19}  -- Brown color
                
                -- Draw a rectangle
                for i = 8, 24 do
                    for j = 8, 24 do
                        if i >= 0 and i < image.width and j >= 0 and j < image.height then
                            image:putPixel(i, j, color)
                        end
                    end
                end
                
                spr:save()
            end
        end
        app.exit()
        """
        
        with open("temp_draw.lua", 'w') as f:
            f.write(script_content)
        
        cmd = [ASEPRITE_PATH, "--batch", "--script", "temp_draw.lua"]
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            print("   ✅ Drew rectangle successfully")
        else:
            print(f"   ❌ Failed to draw rectangle: {result.stderr}")
            return False
        
        # Clean up
        os.remove("temp_draw.lua")
        
        # Test 3: Export as PNG
        print("3. Exporting as PNG...")
        
        cmd = [ASEPRITE_PATH, "--batch", "test_sprite.aseprite", "--save-as", "test_sprite.png"]
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            print("   ✅ Exported PNG successfully")
        else:
            print(f"   ❌ Failed to export PNG: {result.stderr}")
            return False
        
        # Check if files were created
        if os.path.exists("test_sprite.aseprite"):
            print("   ✅ Aseprite file created")
        else:
            print("   ❌ Aseprite file not found")
            return False
            
        if os.path.exists("test_sprite.png"):
            print("   ✅ PNG file created")
        else:
            print("   ❌ PNG file not found")
            return False
        
        print("✅ All tests completed successfully!")
        print("📁 Check 'test_sprite.aseprite' and 'test_sprite.png' for the generated files")
        
        return True
        
    except Exception as e:
        print(f"❌ Test failed: {str(e)}")
        return False

if __name__ == "__main__":
    success = test_aseprite_cli()
    exit(0 if success else 1)
