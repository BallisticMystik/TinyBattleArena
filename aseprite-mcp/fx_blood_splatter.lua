-- Blood Splatter FX Animation
-- Creates a 5-frame animation of blood splatter effect

local spr = Sprite(64, 64)
local palette = spr.palettes[1]

-- Define blood colors
local colors = {
    {r=0, g=0, b=0},       -- Transparent
    {r=128, g=0, b=0},     -- Dark red
    {r=200, g=0, b=0},     -- Bright red
    {r=255, g=0, b=0},     -- Pure red
    {r=100, g=0, b=0},     -- Dried red
    {r=80, g=0, b=0}       -- Very dark red
}

-- Add colors to palette
for i, color in ipairs(colors) do
    palette:setColor(i-1, Color(color.r, color.g, color.b))
end

-- Frame 1: Initial splatter
local cel1 = spr.cels[1]
local img1 = cel1.image
-- Center impact
img1:putPixel(32, 32, 3) -- Pure red center
-- Small splatter
img1:putPixel(30, 30, 2) -- Bright red
img1:putPixel(34, 30, 2)
img1:putPixel(30, 34, 2)
img1:putPixel(34, 34, 2)
img1:putPixel(31, 31, 2)
img1:putPixel(33, 31, 2)
img1:putPixel(31, 33, 2)
img1:putPixel(33, 33, 2)

-- Frame 2: Expanding splatter
local cel2 = spr:newCel(spr.layers[1], 2, Image(64, 64), Point(0, 0))
local img2 = cel2.image
img2:putPixel(32, 32, 3) -- Pure red center
-- Expanding splatter
img2:putPixel(28, 28, 2) -- Bright red
img2:putPixel(36, 28, 2)
img2:putPixel(28, 36, 2)
img2:putPixel(36, 36, 2)
img2:putPixel(32, 26, 2)
img2:putPixel(32, 38, 2)
img2:putPixel(26, 32, 2)
img2:putPixel(38, 32, 2)
-- Additional drops
img2:putPixel(29, 27, 1) -- Dark red
img2:putPixel(35, 27, 1)
img2:putPixel(29, 37, 1)
img2:putPixel(35, 37, 1)

-- Frame 3: Maximum spread
local cel3 = spr:newCel(spr.layers[1], 3, Image(64, 64), Point(0, 0))
local img3 = cel3.image
img3:putPixel(32, 32, 3) -- Pure red center
-- Maximum splatter spread
img3:putPixel(24, 24, 2) -- Bright red
img3:putPixel(40, 24, 2)
img3:putPixel(24, 40, 2)
img3:putPixel(40, 40, 2)
img3:putPixel(32, 20, 2)
img3:putPixel(32, 44, 2)
img3:putPixel(20, 32, 2)
img3:putPixel(44, 32, 2)
-- More drops
img3:putPixel(26, 22, 1) -- Dark red
img3:putPixel(38, 22, 1)
img3:putPixel(26, 42, 1)
img3:putPixel(38, 42, 1)
img3:putPixel(22, 26, 1)
img3:putPixel(42, 26, 1)
img3:putPixel(22, 38, 1)
img3:putPixel(42, 38, 1)

-- Frame 4: Drying effect
local cel4 = spr:newCel(spr.layers[1], 4, Image(64, 64), Point(0, 0))
local img4 = cel4.image
img4:putPixel(32, 32, 4) -- Dried red center
-- Drying splatter
img4:putPixel(26, 26, 4) -- Dried red
img4:putPixel(38, 26, 4)
img4:putPixel(26, 38, 4)
img4:putPixel(38, 38, 4)
img4:putPixel(32, 22, 4)
img4:putPixel(32, 42, 4)
img4:putPixel(22, 32, 4)
img4:putPixel(42, 32, 4)
-- Darker spots
img4:putPixel(28, 24, 5) -- Very dark red
img4:putPixel(36, 24, 5)
img4:putPixel(28, 40, 5)
img4:putPixel(36, 40, 5)

-- Frame 5: Final dried state
local cel5 = spr:newCel(spr.layers[1], 5, Image(64, 64), Point(0, 0))
local img5 = cel5.image
img5:putPixel(32, 32, 5) -- Very dark red center
-- Final dried splatter
img5:putPixel(28, 28, 5) -- Very dark red
img5:putPixel(36, 28, 5)
img5:putPixel(28, 36, 5)
img5:putPixel(36, 36, 5)
img5:putPixel(30, 30, 5)
img5:putPixel(34, 30, 5)
img5:putPixel(30, 34, 5)
img5:putPixel(34, 34, 5)

-- Set frame duration (150ms per frame for slower effect)
for i = 1, 5 do
    spr.frames[i].duration = 150
end

-- Save the animation
spr:saveAs("fx_blood_splatter.aseprite")
print("Created blood splatter animation: fx_blood_splatter.aseprite")
