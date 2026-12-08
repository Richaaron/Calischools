package com.calischools.results.security;

import com.calischools.results.domain.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class UserPrincipal implements UserDetails {

    private final User user;
    private final String profileId;

    public UserPrincipal(User user, String profileId) {
        this.user = user;
        this.profileId = profileId;
    }

    public User getUser() {
        return user;
    }

    public String getProfileId() {
        return profileId;
    }

    public String getRole() {
        return user.getRole().name();
    }

    public String getDisplayName() {
        return user.getDisplayName();
    }

    public boolean isMustChangePassword() {
        return user.isMustChangePassword();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
    }

    @Override
    public String getPassword() {
        return user.getPassword();
    }

    @Override
    public String getUsername() {
        return user.getUsername();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return user.isEnabled();
    }
}
