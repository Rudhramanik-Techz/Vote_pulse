package com.votepulse.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {
    private boolean ok;
    private T data;
    private String message;

    public ApiResponse(boolean ok, T data) {
        this.ok = ok;
        this.data = data;
    }

    public ApiResponse(boolean ok, String message) {
        this.ok = ok;
        this.message = message;
    }
}
