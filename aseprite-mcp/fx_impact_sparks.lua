-- Impact Sparks FX Animation
-- Creates a 6-frame animation of impact sparks

local spr = Sprite(64, 64)
local palette = spr.palettes[1]

-- Define colors for sparks
local colors = {
    {r=255, g=255, b=255}, -- White
    {r=255, g=255, b=0},   -- Yellow
    {r=255, g=128, b=0},   -- Orange
    {r=255, g=0, b=0},     -- Red
    {r=128, g=128, b=128}  -- Gray
}

-- Add colors to palette
for i, color in ipairs(colors) do
    palette:setColor(i-1, Color(color.r, color.g, color.b))
end

-- Frame 1: Initial impact
local cel1 = spr.cels[1]
local img1 = cel1.image
-- Center impact point
img1:putPixel(32, 32, 0) -- White center
-- Small sparks
img1:putPixel(30, 30, 1) -- Yellow
img1:putPixel(34, 30, 1)
img1:putPixel(30, 34, 1)
img1:putPixel(34, 34, 1)

-- Frame 2: Sparks expanding
local cel2 = spr:newCel(spr.layers[1], 2, Image(64, 64), Point(0, 0))
local img2 = cel2.image
img2:putPixel(32, 32, 2) -- Orange center
-- Expanding sparks
img2:putPixel(28, 28, 1) -- Yellow
img2:putPixel(36, 28, 1)
img2:putPixel(28, 36, 1)
img2:putPixel(36, 36, 1)
img2:putPixel(32, 26, 1)
img2:putPixel(32, 38, 1)
img2:putPixel(26, 32, 1)
img2:putPixel(38, 32, 1)

-- Frame 3: Maximum spread
local cel3 = spr:newCel(spr.layers[1], 3, Image(64, 64), Point(0, 0))
local img3 = cel3.image
img3:putPixel(32, 32, 3) -- Red center
-- Maximum spark spread
img3:putPixel(24, 24, 1) -- Yellow
img3:putPixel(40, 24, 1)
img3:putPixel(24, 40, 1)
img3:putPixel(40, 40, 1)
img3:putPixel(32, 20, 1)
img3:putPixel(32, 44, 1)
img3:putPixel(20, 32, 1)
img3:putPixel(44, 32, 1)
-- Additional sparks
img3:putPixel(28, 20, 2) -- Orange
img3:putPixel(36, 20, 2)
img3:putPixel(28, 44, 2)
img3:putPixel(36, 44, 2)

-- Frame 4: Sparks fading
local cel4 = spr:newCel(spr.layers[1], 4, Image(64, 64), Point(0, 0))
local img4 = cel4.image
img4:putPixel(32, 32, 4) -- Gray center
-- Fading sparks
img4:putPixel(26, 26, 2) -- Orange
img4:putPixel(38, 26, 2)
img4:putPixel(26, 38, 2)
img4:putPixel(38, 38, 2)
img4:putPixel(32, 22, 2)
img4:putPixel(32, 42, 2)
img4:putPixel(22, 32, 2)
img4:putPixel(42, 32, 2)

-- Frame 5: Further fading
local cel5 = spr:newCel(spr.layers[1], 5, Image(64, 64), Point(0, 0))
local img5 = cel5.image
img5:putPixel(32, 32, 4) -- Gray center
-- Fewer fading sparks
img5:putPixel(28, 28, 4) -- Gray
img5:putPixel(36, 28, 4)
img5:putPixel(28, 36, 4)
img5:putPixel(36, 36, 4)

-- Frame 6: Final fade
local cel6 = spr:newCel(spr.layers[1], 6, Image(64, 64), Point(0, 0))
local img6 = cel6.image
img6:putPixel(32, 32, 4) -- Gray center
-- Just center remains
img6:putPixel(31, 32, 4)
img6:putPixel(33, 32, 4)
img6:putPixel(32, 31, 4)
img6:putPixel(32, 33, 4)

-- Set frame duration (100ms per frame)
for i = 1, 6 do
    spr.frames[i].duration = 100
end

-- Save the animation
spr:saveAs("fx_impact_sparks.aseprite")
print("Created impact sparks animation: fx_impact_sparks.aseprite")
