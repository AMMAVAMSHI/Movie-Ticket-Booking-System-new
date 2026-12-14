package com.cinebook.security;
import org.springframework.stereotype.Component;
import com.cinebook.exception.ApiException;
import com.cinebook.entity.*;
import com.cinebook.repository.*;

@Component
public class AuthGuard {
  private final AccountRepository accounts;
  public AuthGuard(AccountRepository accounts){ this.accounts=accounts; }
  public Account user(String header){
    if(header==null||!header.startsWith("Bearer ")) throw new ApiException(401,"Please log in");
    return accounts.findByToken(header.substring(7)).orElseThrow(()->new ApiException(401,"Please log in"));
  }
  public void admin(String header){ if(!"ADMIN".equals(user(header).role)) throw new ApiException(403,"Admins only"); }
}
