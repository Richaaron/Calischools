package com.calischools.results.service;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple in-memory brute-force protection for the login endpoint.
 * After {@value #MAX_ATTEMPTS} consecutive failures a username is locked for
 * {@link #LOCK_DURATION}. State is per-instance; a shared store would be needed for
 * multi-instance deployments.
 */
@Service
public class LoginAttemptService {

    public static final int MAX_ATTEMPTS = 5;
    public static final Duration LOCK_DURATION = Duration.ofMinutes(15);

    private record Attempts(int count, Instant lockedUntil) {
    }

    private final Map<String, Attempts> attempts = new ConcurrentHashMap<>();

    public boolean isLocked(String username) {
        Attempts record = attempts.get(key(username));
        if (record == null || record.lockedUntil() == null) {
            return false;
        }
        if (record.lockedUntil().isAfter(Instant.now())) {
            return true;
        }
        attempts.remove(key(username));
        return false;
    }

    public void recordFailure(String username) {
        attempts.compute(key(username), (k, existing) -> {
            int count = existing == null ? 1 : existing.count() + 1;
            Instant lockedUntil = count >= MAX_ATTEMPTS ? Instant.now().plus(LOCK_DURATION) : null;
            return new Attempts(count, lockedUntil);
        });
    }

    public void recordSuccess(String username) {
        attempts.remove(key(username));
    }

    private String key(String username) {
        return username == null ? "" : username.trim().toLowerCase();
    }
}
