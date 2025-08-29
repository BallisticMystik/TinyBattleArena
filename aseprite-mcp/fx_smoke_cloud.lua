-- Smoke Cloud FX Animation
-- Creates a 6-frame animation of smoke cloud effect

local spr = Sprite(64, 64)
local palette = spr.palettes[1]

-- Define smoke colors
local colors = {
    {r=0, g=0, b=0},       -- Transparent
    {r=64, g=64, b=64},    -- Light gray
    {r=128, g=128, b=128}, -- Medium gray
    {r=192, g=192, b=192}, -- Dark gray
    {r=96, g=96, b=96},    -- Mid-light gray
    {r=160, g=160, b=160}  -- Mid-dark gray
}

-- Add colors to palette
for i, color in ipairs(colors) do
    palette:setColor(i-1, Color(color.r, color.g, color.b))
end

-- Frame 1: Initial smoke
local cel1 = spr.cels[1]
local img1 = cel1.image
-- Center smoke
img1:putPixel(32, 32, 2) -- Medium gray center
-- Small smoke cloud
img1:putPixel(31, 31, 1) -- Light gray
img1:putPixel(33, 31, 1)
img1:putPixel(31, 33, 1)
img1:putPixel(33, 33, 1)
img1:putPixel(32, 31, 1)
img1:putPixel(32, 33, 1)
img1:putPixel(31, 32, 1)
img1:putPixel(33, 32, 1)

-- Frame 2: Growing smoke
local cel2 = spr:newCel(spr.layers[1], 2, Image(64, 64), Point(0, 0))
local img2 = cel2.image
img2:putPixel(32, 32, 2) -- Medium gray center
-- Growing smoke cloud
img2:putPixel(30, 30, 1) -- Light gray
img2:putPixel(34, 30, 1)
img2:putPixel(30, 34, 1)
img2:putPixel(34, 34, 1)
img2:putPixel(32, 30, 1)
img2:putPixel(32, 34, 1)
img2:putPixel(30, 32, 1)
img2:putPixel(34, 32, 1)
-- Additional smoke
img2:putPixel(31, 29, 4) -- Mid-light gray
img2:putPixel(33, 29, 4)
img2:putPixel(31, 35, 4)
img2:putPixel(33, 35, 4)

-- Frame 3: Expanding smoke
local cel3 = spr:newCel(spr.layers[1], 3, Image(64, 64), Point(0, 0))
local img3 = cel3.image
img3:putPixel(32, 32, 2) -- Medium gray center
-- Expanding smoke cloud
img3:putPixel(28, 28, 1) -- Light gray
img3:putPixel(36, 28, 1)
img3:putPixel(28, 36, 1)
img3:putPixel(36, 36, 1)
img3:putPixel(32, 28, 1)
img3:putPixel(32, 36, 1)
img3:putPixel(28, 32, 1)
img3:putPixel(36, 32, 1)
-- More smoke
img3:putPixel(29, 27, 4) -- Mid-light gray
img3:putPixel(35, 27, 4)
img3:putPixel(29, 37, 4)
img3:putPixel(35, 37, 4)
img3:putPixel(27, 29, 4)
img3:putPixel(37, 29, 4)
img3:putPixel(27, 35, 4)
img3:putPixel(37, 35, 4)

-- Frame 4: Maximum smoke
local cel4 = spr:newCel(spr.layers[1], 4, Image(64, 64), Point(0, 0))
local img4 = cel4.image
img4:putPixel(32, 32, 2) -- Medium gray center
-- Maximum smoke spread
img4:putPixel(26, 26, 1) -- Light gray
img4:putPixel(38, 26, 1)
img4:putPixel(26, 38, 1)
img4:putPixel(38, 38, 1)
img4:putPixel(32, 26, 1)
img4:putPixel(32, 38, 1)
img4:putPixel(26, 32, 1)
img4:putPixel(38, 32, 1)
-- Extensive smoke
img4:putPixel(27, 25, 4) -- Mid-light gray
img4:putPixel(37, 25, 4)
img4:putPixel(27, 39, 4)
img4:putPixel(37, 39, 4)
img4:putPixel(25, 27, 4)
img4:putPixel(39, 27, 4)
img4:putPixel(25, 37, 4)
img4:putPixel(39, 37, 4)
-- Additional smoke
img4:putPixel(28, 24, 5) -- Mid-dark gray
img4:putPixel(36, 24, 5)
img4:putPixel(28, 40, 5)
img4:putPixel(36, 40, 5)

-- Frame 5: Fading smoke
local cel5 = spr:newCel(spr.layers[1], 5, Image(64, 64), Point(0, 0))
local img5 = cel5.image
img5:putPixel(32, 32, 2) -- Medium gray center
-- Fading smoke cloud
img5:putPixel(28, 28, 4) -- Mid-light gray
img5:putPixel(36, 28, 4)
img5:putPixel(28, 36, 4)
img5:putPixel(36, 36, 4)
img5:putPixel(32, 28, 4)
img5:putPixel(32, 36, 4)
img5:putPixel(28, 32, 4)
img5:putPixel(36, 32, 4)
-- Fading smoke
img5:putPixel(29, 27, 5) -- Mid-dark gray
img5:putPixel(35, 27, 5)
img5:putPixel(29, 37, 5)
img5:putPixel(35, 37, 5)
img5:putPixel(27, 29, 5)
img5:putPixel(37, 29, 5)
img5:putPixel(27, 35, 5)
img5:putPixel(37, 35, 5)

-- Frame 6: Final smoke
local cel6 = spr:newCel(spr.layers[1], 6, Image(64, 64), Point(0, 0))
local img6 = cel6.image
img6:putPixel(32, 32, 2) -- Medium gray center
-- Final smoke cloud
img6:putPixel(30, 30, 5) -- Mid-dark gray
img6:putPixel(34, 30, 5)
img6:putPixel(30, 34, 5)
img6:putPixel(34, 34, 5)
img6:putPixel(32, 30, 5)
img6:putPixel(32, 34, 5)
img6:putPixel(30, 32, 5)
img6:putPixel(34, 32, 5)
-- Center smoke
img6:putPixel(31, 31, 3) -- Dark gray
img6:putPixel(33, 31, 3)
img6:putPixel(31, 33, 3)
img6:putPixel(33, 33, 3)

-- Set frame duration (200ms per frame for slower effect)
for i = 1, 6 do
    spr.frames[i].duration = 200
end

-- Save the animation
spr:saveAs("fx_smoke_cloud.aseprite")
print("Created smoke cloud animation: fx_smoke_cloud.aseprite")
