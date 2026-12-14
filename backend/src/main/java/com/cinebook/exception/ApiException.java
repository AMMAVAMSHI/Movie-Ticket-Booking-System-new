package com.cinebook.exception;

public class ApiException extends RuntimeException {
  public final int status;
  public ApiException(int status,String message){ super(message); this.status=status; }
  public static void check(boolean ok,String message){ if(!ok) throw new ApiException(400,message); }
}
