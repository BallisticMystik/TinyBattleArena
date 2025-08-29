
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
        local color = Color{r=255, g=215, b=0}
        
        -- Draw rectangle
        for i = 16, 31 do
            for j = 4, 19 do
                if i >= 0 and i < image.width and j >= 0 and j < image.height then
                    image:putPixel(i, j, color)
                end
            end
        end
        
        app.refresh()
        