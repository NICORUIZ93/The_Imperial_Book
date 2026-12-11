package co.reparto.pedidos.config;

import java.net.URI;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.sqs.SqsClient;

@Configuration
public class AwsLocalConfiguration {

    @Bean
    S3Client evidenciaS3Client(
            @Value("${farologistica.aws.endpoint}") URI endpoint,
            @Value("${farologistica.aws.region}") String region,
            @Value("${farologistica.aws.access-key}") String accessKey,
            @Value("${farologistica.aws.secret-key}") String secretKey) {
        return S3Client.builder()
                .endpointOverride(endpoint)
                .region(Region.of(region))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(accessKey, secretKey)))
                .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build())
                .build();
    }

    @Bean
    SqsClient evidenciaSqsClient(
            @Value("${farologistica.aws.endpoint}") URI endpoint,
            @Value("${farologistica.aws.region}") String region,
            @Value("${farologistica.aws.access-key}") String accessKey,
            @Value("${farologistica.aws.secret-key}") String secretKey) {
        return SqsClient.builder()
                .endpointOverride(endpoint)
                .region(Region.of(region))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(accessKey, secretKey)))
                .build();
    }
}
