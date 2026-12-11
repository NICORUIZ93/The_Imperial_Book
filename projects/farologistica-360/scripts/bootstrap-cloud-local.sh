#!/usr/bin/env bash
set -euo pipefail

if ! command -v aws >/dev/null 2>&1; then
  echo "Se requiere AWS CLI para aprovisionar los recursos locales." >&2
  exit 1
fi

endpoint='http://localhost:4566'
bucket='farologistica-evidencias'
queue='farologistica-procesamiento-evidencias'
dead_letter_queue='farologistica-procesamiento-evidencias-dlq'

unset AWS_PROFILE AWS_DEFAULT_PROFILE
export AWS_ACCESS_KEY_ID=test
export AWS_SECRET_ACCESS_KEY=test
export AWS_DEFAULT_REGION=us-east-1
export AWS_EC2_METADATA_DISABLED=true
export AWS_ENDPOINT_URL="$endpoint"

aws_cli=(aws --endpoint-url "$endpoint")

ready=false
for attempt in {1..30}; do
  if "${aws_cli[@]}" s3api list-buckets --output json >/dev/null 2>&1; then
    ready=true
    break
  fi
  sleep 1
done

if [[ "$ready" != true ]]; then
  echo "Floci no respondió en $endpoint. Revisa docker compose --profile cloud logs floci." >&2
  exit 1
fi

buckets=$("${aws_cli[@]}" s3api list-buckets --query 'Buckets[].Name' --output text)
if [[ " $buckets " != *" $bucket "* ]]; then
  "${aws_cli[@]}" s3api create-bucket --bucket "$bucket" >/dev/null
fi

queues=$("${aws_cli[@]}" sqs list-queues --query 'QueueUrls[]' --output text)
if [[ " $queues " != *"/$dead_letter_queue"* ]]; then
  "${aws_cli[@]}" sqs create-queue --queue-name "$dead_letter_queue" >/dev/null
fi
if [[ " $queues " != *"/$queue"* ]]; then
  "${aws_cli[@]}" sqs create-queue --queue-name "$queue" >/dev/null
fi

"${aws_cli[@]}" s3api head-bucket --bucket "$bucket"
queue_url=$("${aws_cli[@]}" sqs get-queue-url --queue-name "$queue" --query QueueUrl --output text)
dead_letter_url=$("${aws_cli[@]}" sqs get-queue-url --queue-name "$dead_letter_queue" --query QueueUrl --output text)
dead_letter_arn=$("${aws_cli[@]}" sqs get-queue-attributes \
  --queue-url "$dead_letter_url" \
  --attribute-names QueueArn \
  --query 'Attributes.QueueArn' \
  --output text)
queue_attributes=$(jq -cn --arg arn "$dead_letter_arn" \
  '{VisibilityTimeout:"60",RedrivePolicy:({deadLetterTargetArn:$arn,maxReceiveCount:"5"}|tojson)}')
"${aws_cli[@]}" sqs set-queue-attributes \
  --queue-url "$queue_url" \
  --attributes "$queue_attributes" >/dev/null

printf 'Floci local verificado: %s\nS3 bucket: %s\nSQS queue: %s\nSQS DLQ: %s\n' \
  "$endpoint" "$bucket" "$queue_url" "$dead_letter_url"
