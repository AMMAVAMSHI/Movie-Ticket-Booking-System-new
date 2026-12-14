package com.cinebook.service;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.cinebook.exception.ApiException;
import com.cinebook.entity.*;
import com.cinebook.repository.*;
import com.cinebook.dto.*;

@Service
public class AuthService {
  private final AccountRepository accounts; private final PasswordEncoder encoder;
  public AuthService(AccountRepository accounts,PasswordEncoder encoder){ this.accounts=accounts; this.encoder=encoder; }
  private static String email(AuthRequest r){ return r.email()==null?"":r.email().trim().toLowerCase(); }
  public AuthResponse register(AuthRequest r){
    String email=email(r);
    ApiException.check(email.contains("@")&&r.password()!=null&&r.password().length()>=8,"Enter a valid email and a password of 8+ characters");
    ApiException.check(accounts.findByEmail(email).isEmpty(),"Email already registered");
    var a=new Account(); a.email=email; a.role="CUSTOMER"; a.passwordHash=encoder.encode(r.password());
    return session(a);
  }
  public AuthResponse login(AuthRequest r){
    return session(accounts.findByEmail(email(r)).filter(a->r.password()!=null&&encoder.matches(r.password(),a.passwordHash))
      .orElseThrow(()->new ApiException(401,"Wrong email or password")));
  }
  private AuthResponse session(Account a){ a.token=UUID.randomUUID().toString(); accounts.save(a); return new AuthResponse(a.token,a.role,a.email); }
}
