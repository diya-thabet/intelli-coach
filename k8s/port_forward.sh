#!/bin/bash
echo "🔌 Forwarding Backend Service to localhost:8000..."
echo "Use Ctrl+C to stop."
kubectl port-forward svc/backend-service 8000:8000
