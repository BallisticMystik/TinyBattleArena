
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
        