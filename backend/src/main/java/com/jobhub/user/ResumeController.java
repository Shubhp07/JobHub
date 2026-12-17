package com.jobhub.user;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.jobhub.common.SupabaseStorageService;
import com.jobhub.common.SupabaseStorageService.StoredObject;

/**
 * Serves resumes and profile images stored in Supabase Storage buckets.
 */
@RestController
public class ResumeController {

    private final SupabaseStorageService supabaseStorageService;
    private final String resumeBucket;
    private final String profileImageBucket;

    public ResumeController(
            SupabaseStorageService supabaseStorageService,
            @Value("${supabase.storage.resume-bucket:resume}") String resumeBucket,
            @Value("${supabase.storage.profile-image-bucket:profile-images}") String profileImageBucket) {
        this.supabaseStorageService = supabaseStorageService;
        this.resumeBucket = resumeBucket;
        this.profileImageBucket = profileImageBucket;
    }

    @GetMapping("/api/resumes/{filename:.+}")
    public ResponseEntity<byte[]> getResume(@PathVariable String filename) {
        return serveFromBucket(resumeBucket, filename, MediaType.APPLICATION_PDF_VALUE);
    }

    @GetMapping("/api/profile-images/{filename:.+}")
    public ResponseEntity<byte[]> getProfileImage(@PathVariable String filename) {
        return serveFromBucket(profileImageBucket, filename, MediaType.IMAGE_PNG_VALUE);
    }

    private ResponseEntity<byte[]> serveFromBucket(String bucket, String filename, String fallbackContentType) {
        try {
            StoredObject stored = supabaseStorageService.downloadFile(bucket, filename);
            if (stored == null) {
                return ResponseEntity.notFound().build();
            }
            String contentType = stored.contentType();
            if (contentType == null || contentType.isBlank()
                    || MediaType.APPLICATION_OCTET_STREAM_VALUE.equals(contentType)) {
                contentType = fallbackContentType;
            }
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                    .header(HttpHeaders.CONTENT_TYPE, contentType)
                    .body(stored.content());
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
