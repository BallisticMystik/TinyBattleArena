#!/usr/bin/env python3
"""
Test script for Aseprite MCP server
"""

import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from aseprite_mcp import create_canvas, draw_rectangle, export_sprite

async def test_aseprite_mcp():
    """Test the Aseprite MCP server functionality"""
    
    print("🧪 Testing Aseprite MCP Server...")
    
    try:
        # Test 1: Create a canvas
        print("1. Creating test canvas...")
        result = await create_canvas(48, 48, "test_viking.aseprite")
        print(f"   Result: {result.content[0].text}")
        
        # Test 2: Draw a rectangle (Viking body)
        print("2. Drawing Viking body...")
        result = await draw_rectangle("test_viking.aseprite", 8, 8, 32, 32, "8B4513", fill=True)
        print(f"   Result: {result.content[0].text}")
        
        # Test 3: Draw Viking head
        print("3. Drawing Viking head...")
        result = await draw_rectangle("test_viking.aseprite", 16, 4, 16, 16, "FFD700", fill=True)
        print(f"   Result: {result.content[0].text}")
        
        # Test 4: Export as PNG
        print("4. Exporting as PNG...")
        result = await export_sprite("test_viking.aseprite", "test_viking.png", scale=2.0)
        print(f"   Result: {result.content[0].text}")
        
        print("✅ All tests completed successfully!")
        print("📁 Check 'test_viking.png' for the generated sprite")
        
    except Exception as e:
        print(f"❌ Test failed: {str(e)}")
        return False
    
    return True

if __name__ == "__main__":
    success = asyncio.run(test_aseprite_mcp())
    sys.exit(0 if success else 1)
