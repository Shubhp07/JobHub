package com.jobhub.user;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.jobhub.user.User;
import com.jobhub.user.UserType;


@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    
    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    Page<User> findByUserType(UserType userType, Pageable pageable);

    @Query("SELECT u FROM User u WHERE " +
           "(:keyword = '' OR " +
           "LOWER(u.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(CONCAT(u.firstName, ' ', u.lastName)) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(COALESCE(u.location, '')) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(COALESCE(u.title, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<User> searchAllUsersForAdmin(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT u FROM User u WHERE u.userType = :userType AND " +
           "(:keyword = '' OR " +
           "LOWER(u.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(CONCAT(u.firstName, ' ', u.lastName)) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(COALESCE(u.location, '')) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(COALESCE(u.title, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<User> searchAllUsersForAdminByType(
        @Param("keyword") String keyword,
        @Param("userType") UserType userType,
        Pageable pageable);
    
    @Query("SELECT u FROM User u WHERE u.userType = :userType AND u.isActive = true")
    Page<User> findActiveUsersByType(@Param("userType")UserType userType, Pageable pageable);
    
    @Query("SELECT u FROM User u WHERE u.userType = 'JOBSEEKER' AND " +
           "(LOWER(u.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.location) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<User> searchJobSeekers(@Param("keyword") String keyword, Pageable pageable);
}