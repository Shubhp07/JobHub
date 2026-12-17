package com.jobhub.common;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Arrays;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * Client for Supabase Storage REST API (upload and download from private/public buckets).
 */
@Service
public class SupabaseStorageService {

    public record StoredObject(byte[] content, String contentType) {}

    private final HttpClient httpClient;
    private final String supabaseUrl;
    private final String serviceRoleKey;

    public SupabaseStorageService(
            @Value("${supabase.url:}") String supabaseUrl,
            @Value("${supabase.service-role-key:}") String serviceRoleKey) {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
        this.supabaseUrl = stripTrailingSlash(supabaseUrl);
        this.serviceRoleKey = serviceRoleKey == null ? "" : serviceRoleKey.trim();
    }

    /**
     * Uploads a multipart file to the specified Supabase Storage bucket and object path.
     */
    public void uploadFile(String bucket, String objectPath, MultipartFile file) {
        ensureConfigured();
        String safePath = sanitizeObjectPath(objectPath);
        String contentType = file.getContentType();
        if (contentType == null || contentType.isBlank()) {
            contentType = "application/octet-stream";
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new RuntimeException("Failed to read uploaded file bytes", e);
        }

        String endpoint = buildObjectUrl(bucket, safePath);
        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .timeout(Duration.ofSeconds(30))
                .header("apikey", serviceRoleKey)
                .header("Content-Type", contentType)
                .header("x-upsert", "true");
        if (!serviceRoleKey.startsWith("sb_secret_")) {
            builder.header("Authorization", "Bearer " + serviceRoleKey);
        }
        HttpRequest request = builder
                .POST(HttpRequest.BodyPublishers.ofByteArray(bytes))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new RuntimeException("Supabase Storage upload failed (" + response.statusCode() + "): " + response.body());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Supabase Storage upload interrupted", e);
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload file to Supabase Storage", e);
        }
    }

    /**
     * Downloads an object from the specified Supabase Storage bucket, or returns null if not found.
     */
    public StoredObject downloadFile(String bucket, String objectPath) {
        ensureConfigured();
        String safePath = sanitizeObjectPath(objectPath);
        String endpoint = buildObjectUrl(bucket, safePath);

        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .timeout(Duration.ofSeconds(30))
                .header("apikey", serviceRoleKey);
        if (!serviceRoleKey.startsWith("sb_secret_")) {
            builder.header("Authorization", "Bearer " + serviceRoleKey);
        }
        HttpRequest request = builder.GET().build();

        try {
            HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() == 404 || response.statusCode() == 400) {
                return null;
            }
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new RuntimeException("Supabase Storage download failed (" + response.statusCode() + ")");
            }
            String contentType = response.headers()
                    .firstValue("Content-Type")
                    .orElse("application/octet-stream");
            return new StoredObject(response.body(), contentType);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Supabase Storage download interrupted", e);
        } catch (IOException e) {
            throw new RuntimeException("Failed to download file from Supabase Storage", e);
        }
    }

    private void ensureConfigured() {
        if (supabaseUrl.isEmpty() || serviceRoleKey.isEmpty()) {
            throw new IllegalStateException(
                    "Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
        }
    }

    private String buildObjectUrl(String bucket, String objectPath) {
        String encodedBucket = encodeSegment(bucket);
        String encodedPath = Arrays.stream(objectPath.split("/"))
                .filter(s -> !s.isEmpty())
                .map(this::encodeSegment)
                .collect(Collectors.joining("/"));
        return supabaseUrl + "/storage/v1/object/" + encodedBucket + "/" + encodedPath;
    }

    private String encodeSegment(String segment) {
        return URLEncoder.encode(segment, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private String sanitizeObjectPath(String objectPath) {
        if (objectPath == null || objectPath.isBlank() || objectPath.contains("..")) {
            throw new IllegalArgumentException("Invalid storage object path");
        }
        return objectPath.replace("\\", "/").replaceAll("^/+", "");
    }

    private String stripTrailingSlash(String url) {
        if (url == null) {
            return "";
        }
        String trimmed = url.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }
}
