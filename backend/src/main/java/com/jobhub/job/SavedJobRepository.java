package com.jobhub.job;

import com.jobhub.job.Job;
import com.jobhub.job.SavedJob;
import com.jobhub.user.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {
    Page<SavedJob> findByUser(User user, Pageable pageable);
    
    Optional<SavedJob> findByUserAndJob(User user, Job job);
    
    boolean existsByUserAndJob(User user, Job job);
    
    void deleteByUserAndJob(User user, Job job);

    @Modifying
    @Query("DELETE FROM SavedJob sj WHERE sj.user = :user")
    void deleteAllByUser(@Param("user") User user);
}