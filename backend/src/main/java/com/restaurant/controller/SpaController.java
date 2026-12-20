package com.restaurant.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {
    @GetMapping({"/dashboard", "/menu-categories", "/menu-items",
            "/dining-tables", "/customers", "/reservations"})
    public String index() {
        return "forward:/index.html";
    }
}
