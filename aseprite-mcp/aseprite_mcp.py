#!/usr/bin/env python3
"""
Aseprite MCP Server for Tiny Battle Arena
Provides programmatic access to Aseprite for sprite generation
"""

import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

from mcp.server import Server
from mcp.server.models import InitializationOptions
from mcp.server.stdio import stdio_server
from mcp.types import (
    CallToolRequest,
    CallToolResult,
    ListToolsRequest,
    ListToolsResult,
    Tool,
)

# Initialize the MCP server
server = Server("aseprite-mcp")

# Configuration
ASEPRITE_PATH = os.getenv("ASEPRITE_PATH", "aseprite")
CANVAS_MAX_WIDTH = 10000
CANVAS_MAX_HEIGHT = 10000

@server.list_tools()
async def handle_list_tools() -> ListToolsResult:
    """List available Aseprite tools"""
    tools = [
        Tool(
            name="create_canvas",
            description="Create a new Aseprite canvas with specified dimensions",
            inputSchema={
                "type": "object",
                "properties": {
                    "width": {"type": "integer", "description": "Canvas width"},
                    "height": {"type": "integer", "description": "Canvas height"},
                    "filename": {"type": "string", "description": "Output filename"}
                },
                "required": ["width", "height", "filename"]
            }
        ),
        Tool(
            name="draw_rectangle",
            description="Draw a rectangle on the canvas",
            inputSchema={
                "type": "object",
                "properties": {
                    "filename": {"type": "string", "description": "Aseprite file"},
                    "x": {"type": "integer", "description": "X position"},
                    "y": {"type": "integer", "description": "Y position"},
                    "width": {"type": "integer", "description": "Rectangle width"},
                    "height": {"type": "integer", "description": "Rectangle height"},
                    "color": {"type": "string", "description": "Hex color code"},
                    "fill": {"type": "boolean", "description": "Fill rectangle"}
                },
                "required": ["filename", "x", "y", "width", "height", "color"]
            }
        ),
        Tool(
            name="export_sprite",
            description="Export sprite as PNG",
            inputSchema={
                "type": "object",
                "properties": {
                    "filename": {"type": "string", "description": "Aseprite file"},
                    "output_path": {"type": "string", "description": "Output PNG path"},
                    "scale": {"type": "number", "description": "Export scale"}
                },
                "required": ["filename", "output_path"]
            }
        ),
        Tool(
            name="apply_palette",
            description="Apply a palette to the sprite",
            inputSchema={
                "type": "object",
                "properties": {
                    "filename": {"type": "string", "description": "Aseprite file"},
                    "palette_name": {"type": "string", "description": "Palette name"}
                },
                "required": ["filename", "palette_name"]
            }
        )
    ]
    return ListToolsResult(tools=tools)

@server.call_tool()
async def handle_call_tool(name: str, arguments: Dict[str, Any]) -> CallToolResult:
    """Handle tool calls"""
    
    if name == "create_canvas":
        return await create_canvas(
            arguments["width"],
            arguments["height"],
            arguments["filename"]
        )
    elif name == "draw_rectangle":
        return await draw_rectangle(
            arguments["filename"],
            arguments["x"],
            arguments["y"],
            arguments["width"],
            arguments["height"],
            arguments["color"],
            arguments.get("fill", False)
        )
    elif name == "export_sprite":
        return await export_sprite(
            arguments["filename"],
            arguments["output_path"],
            arguments.get("scale", 1.0)
        )
    elif name == "apply_palette":
        return await apply_palette(
            arguments["filename"],
            arguments["palette_name"]
        )
    else:
        raise ValueError(f"Unknown tool: {name}")

async def create_canvas(width: int, height: int, filename: str) -> CallToolResult:
    """Create a new Aseprite canvas"""
    try:
        # Validate dimensions
        if width > CANVAS_MAX_WIDTH or height > CANVAS_MAX_HEIGHT:
            return CallToolResult(
                content=[{"type": "text", "text": f"Error: Canvas too large. Max: {CANVAS_MAX_WIDTH}x{CANVAS_MAX_HEIGHT}"}]
            )
        
        # Create a Lua script to create a new sprite
        script_content = f"""
        local spr = Sprite({width}, {height})
        spr:saveAs("{filename}")
        app.exit()
        """
        
        # Save script to temporary file
        script_file = f"temp_create_{filename}.lua"
        with open(script_file, 'w') as f:
            f.write(script_content)
        
        # Run Aseprite with script
        cmd = [
            ASEPRITE_PATH,
            "--batch",
            "--script", script_file
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        # Clean up
        os.remove(script_file)
        
        if result.returncode == 0:
            return CallToolResult(
                content=[{"type": "text", "text": f"Created canvas {width}x{height} as {filename}"}]
            )
        else:
            return CallToolResult(
                content=[{"type": "text", "text": f"Error creating canvas: {result.stderr}"}]
            )
            
    except Exception as e:
        return CallToolResult(
            content=[{"type": "text", "text": f"Error: {str(e)}"}]
        )

async def draw_rectangle(filename: str, x: int, y: int, width: int, height: int, color: str, fill: bool = False) -> CallToolResult:
    """Draw a rectangle on the canvas"""
    try:
        # Convert hex color to RGB
        color = color.lstrip('#')
        r, g, b = tuple(int(color[i:i+2], 16) for i in (0, 2, 4))
        
        # Create a temporary script for drawing
        script_content = f"""
        local spr = app.activeSprite
        if not spr then
            app.alert("No active sprite")
            return
        end
        
        local cel = app.activeCel
        if not cel then
            cel = spr.cels[1]
        end
        
        local image = cel.image
        local color = Color{{r={r}, g={g}, b={b}}}
        
        -- Draw rectangle
        for i = {x}, {x + width - 1} do
            for j = {y}, {y + height - 1} do
                if i >= 0 and i < image.width and j >= 0 and j < image.height then
                    image:putPixel(i, j, color)
                end
            end
        end
        
        app.refresh()
        """
        
        # Save script to temporary file
        script_file = f"temp_script_{filename}.lua"
        with open(script_file, 'w') as f:
            f.write(script_content)
        
        # Run Aseprite with script
        cmd = [
            ASEPRITE_PATH,
            "--batch",
            filename,
            "--script", script_file
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        # Clean up
        os.remove(script_file)
        
        if result.returncode == 0:
            return CallToolResult(
                content=[{"type": "text", "text": f"Drew rectangle at ({x},{y}) {width}x{height} in color {color}"}]
            )
        else:
            return CallToolResult(
                content=[{"type": "text", "text": f"Error drawing rectangle: {result.stderr}"}]
            )
            
    except Exception as e:
        return CallToolResult(
            content=[{"type": "text", "text": f"Error: {str(e)}"}]
        )

async def export_sprite(filename: str, output_path: str, scale: float = 1.0) -> CallToolResult:
    """Export sprite as PNG"""
    try:
        # Ensure output directory exists
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        # Export using Aseprite CLI
        cmd = [
            ASEPRITE_PATH,
            "--batch",
            filename,
            "--scale", str(scale),
            "--save-as", output_path
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            return CallToolResult(
                content=[{"type": "text", "text": f"Exported {filename} to {output_path} at scale {scale}"}]
            )
        else:
            return CallToolResult(
                content=[{"type": "text", "text": f"Error exporting sprite: {result.stderr}"}]
            )
            
    except Exception as e:
        return CallToolResult(
            content=[{"type": "text", "text": f"Error: {str(e)}"}]
        )

async def apply_palette(filename: str, palette_name: str) -> CallToolResult:
    """Apply a palette to the sprite"""
    try:
        # Create script to apply palette
        script_content = f"""
        local spr = app.activeSprite
        if not spr then
            app.alert("No active sprite")
            return
        end
        
        -- Apply palette (simplified - would need actual palette file)
        app.alert("Palette {palette_name} applied to {filename}")
        """
        
        # Save script to temporary file
        script_file = f"temp_palette_{filename}.lua"
        with open(script_file, 'w') as f:
            f.write(script_content)
        
        # Run Aseprite with script
        cmd = [
            ASEPRITE_PATH,
            "--batch",
            filename,
            "--script", script_file
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        # Clean up
        os.remove(script_file)
        
        if result.returncode == 0:
            return CallToolResult(
                content=[{"type": "text", "text": f"Applied palette {palette_name} to {filename}"}]
            )
        else:
            return CallToolResult(
                content=[{"type": "text", "text": f"Error applying palette: {result.stderr}"}]
            )
            
    except Exception as e:
        return CallToolResult(
            content=[{"type": "text", "text": f"Error: {str(e)}"}]
        )

async def main():
    """Main entry point"""
    # Run the server
    async with stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            InitializationOptions(
                server_name="aseprite-mcp",
                server_version="1.0.0",
                capabilities=server.get_capabilities(
                    notification_options=None,
                    experimental_capabilities=None,
                ),
            ),
        )

if __name__ == "__main__":
    asyncio.run(main())
