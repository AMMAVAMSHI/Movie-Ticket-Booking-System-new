package com.cinebook.controller;
import org.springframework.web.bind.annotation.*;
import com.cinebook.service.*;
import com.cinebook.dto.*;

@RestController @RequestMapping("/api/auth")
public class AuthController {
  private final AuthService auth;
  public AuthController(AuthService auth){ this.auth=auth; }
  @PostMapping("/register") public AuthResponse register(@RequestBody AuthRequest r){ return auth.register(r); }
  @PostMapping("/login") public AuthResponse login(@RequestBody AuthRequest r){ return auth.login(r); }
}
