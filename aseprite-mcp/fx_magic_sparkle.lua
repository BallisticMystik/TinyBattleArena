-- Magic Sparkle FX Animation
-- Creates a 8-frame animation of magical sparkle effect

local spr = Sprite(64, 64)
local palette = spr.palettes[1]

-- Define magic colors
local colors = {
    {r=0, g=0, b=0},       -- Transparent
    {r=255, g=255, b=255}, -- White
    {r=255, g=255, b=0},   -- Yellow
    {r=0, g=255, b=255},   -- Cyan
    {r=255, g=0, b=255},   -- Magenta
    {r=0, g=255, b=0},     -- Green
    {r=128, g=128, b=255}, -- Light blue
    {r=255, g=128, b=255}  -- Light magenta
}

-- Add colors to palette
for i, color in ipairs(colors) do
    palette:setColor(i-1, Color(color.r, color.g, color.b))
end

-- Frame 1: Initial sparkle
local cel1 = spr.cels[1]
local img1 = cel1.image
-- Center sparkle
img1:putPixel(32, 32, 1) -- White center
-- Small sparkles
img1:putPixel(30, 32, 2) -- Yellow
img1:putPixel(34, 32, 2)
img1:putPixel(32, 30, 2)
img1:putPixel(32, 34, 2)

-- Frame 2: Growing sparkles
local cel2 = spr:newCel(spr.layers[1], 2, Image(64, 64), Point(0, 0))
local img2 = cel2.image
img2:putPixel(32, 32, 1) -- White center
-- Growing sparkles
img2:putPixel(28, 32, 2) -- Yellow
img2:putPixel(36, 32, 2)
img2:putPixel(32, 28, 2)
img2:putPixel(32, 36, 2)
-- Diagonal sparkles
img2:putPixel(30, 30, 3) -- Cyan
img2:putPixel(34, 30, 3)
img2:putPixel(30, 34, 3)
img2:putPixel(34, 34, 3)

-- Frame 3: Maximum sparkle
local cel3 = spr:newCel(spr.layers[1], 3, Image(64, 64), Point(0, 0))
local img3 = cel3.image
img3:putPixel(32, 32, 1) -- White center
-- Maximum sparkle spread
img3:putPixel(24, 32, 2) -- Yellow
img3:putPixel(40, 32, 2)
img3:putPixel(32, 24, 2)
img3:putPixel(32, 40, 2)
-- Diagonal sparkles
img3:putPixel(28, 28, 3) -- Cyan
img3:putPixel(36, 28, 3)
img3:putPixel(28, 36, 3)
img3:putPixel(36, 36, 3)
-- Additional sparkles
img3:putPixel(26, 30, 4) -- Magenta
img3:putPixel(38, 30, 4)
img3:putPixel(30, 26, 4)
img3:putPixel(30, 38, 4)

-- Frame 4: Color shift
local cel4 = spr:newCel(spr.layers[1], 4, Image(64, 64), Point(0, 0))
local img4 = cel4.image
img4:putPixel(32, 32, 1) -- White center
-- Color shifted sparkles
img4:putPixel(24, 32, 3) -- Cyan
img4:putPixel(40, 32, 3)
img4:putPixel(32, 24, 3)
img4:putPixel(32, 40, 3)
-- Diagonal sparkles
img4:putPixel(28, 28, 4) -- Magenta
img4:putPixel(36, 28, 4)
img4:putPixel(28, 36, 4)
img4:putPixel(36, 36, 4)
-- Additional sparkles
img4:putPixel(26, 30, 5) -- Green
img4:putPixel(38, 30, 5)
img4:putPixel(30, 26, 5)
img4:putPixel(30, 38, 5)

-- Frame 5: More color variety
local cel5 = spr:newCel(spr.layers[1], 5, Image(64, 64), Point(0, 0))
local img5 = cel5.image
img5:putPixel(32, 32, 1) -- White center
-- Color variety sparkles
img5:putPixel(24, 32, 4) -- Magenta
img5:putPixel(40, 32, 4)
img5:putPixel(32, 24, 4)
img5:putPixel(32, 40, 4)
-- Diagonal sparkles
img5:putPixel(28, 28, 5) -- Green
img5:putPixel(36, 28, 5)
img5:putPixel(28, 36, 5)
img5:putPixel(36, 36, 5)
-- Additional sparkles
img5:putPixel(26, 30, 6) -- Light blue
img5:putPixel(38, 30, 6)
img5:putPixel(30, 26, 6)
img5:putPixel(30, 38, 6)

-- Frame 6: Fading sparkles
local cel6 = spr:newCel(spr.layers[1], 6, Image(64, 64), Point(0, 0))
local img6 = cel6.image
img6:putPixel(32, 32, 1) -- White center
-- Fading sparkles
img6:putPixel(26, 32, 5) -- Green
img6:putPixel(38, 32, 5)
img6:putPixel(32, 26, 5)
img6:putPixel(32, 38, 5)
-- Diagonal sparkles
img6:putPixel(30, 30, 6) -- Light blue
img6:putPixel(34, 30, 6)
img6:putPixel(30, 34, 6)
img6:putPixel(34, 34, 6)

-- Frame 7: Further fading
local cel7 = spr:newCel(spr.layers[1], 7, Image(64, 64), Point(0, 0))
local img7 = cel7.image
img7:putPixel(32, 32, 1) -- White center
-- Fewer fading sparkles
img7:putPixel(28, 32, 6) -- Light blue
img7:putPixel(36, 32, 6)
img7:putPixel(32, 28, 6)
img7:putPixel(32, 36, 6)
-- Center sparkles
img7:putPixel(30, 32, 7) -- Light magenta
img7:putPixel(34, 32, 7)
img7:putPixel(32, 30, 7)
img7:putPixel(32, 34, 7)

-- Frame 8: Final sparkle
local cel8 = spr:newCel(spr.layers[1], 8, Image(64, 64), Point(0, 0))
local img8 = cel8.image
img8:putPixel(32, 32, 1) -- White center
-- Final sparkles
img8:putPixel(31, 32, 7) -- Light magenta
img8:putPixel(33, 32, 7)
img8:putPixel(32, 31, 7)
img8:putPixel(32, 33, 7)

-- Set frame duration (80ms per frame for faster effect)
for i = 1, 8 do
    spr.frames[i].duration = 80
end

-- Save the animation
spr:saveAs("fx_magic_sparkle.aseprite")
print("Created magic sparkle animation: fx_magic_sparkle.aseprite")
