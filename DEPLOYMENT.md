# Deployment Guide: IntelliCoach 🚀

This guide provides step-by-step instructions to Dockerize and Orchestrate the IntelliCoach platform using Kubernetes.

## 1. Dockerization 🐳

### Backend
Build and run the FastAPI backend container.

```bash
# Navigate to backend
cd backend

# Build Image
docker build -t intellicoach-backend:latest .

# Run Container (Port 8000)
docker run -d -p 8000:8000 --name intellicoach-api --env-file .env intellicoach-backend:latest
```

### Frontend
Build and run the Vite + Nginx frontend container.

```bash
# Navigate to frontend
cd frontend

# Build Image
docker build -t intellicoach-frontend:latest .

# Run Container (Port 80)
# Maps local port 3000 to container port 80
docker run -d -p 3000:80 --name intellicoach-web intellicoach-frontend:latest
```

---

## 2. Kubernetes Orchestration (K8s) ☸️

Save the following YAML files to a `k8s/` directory and apply them to your cluster (Minikube/EKS/GKE).

### `k8s/backend-deployment.yaml`
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: intellicoach-backend:latest
        imagePullPolicy: IfNotPresent  # For local development
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          value: "sqlite:///./test.db" # Update for Prod DB
        - name: HUGGINGFACE_API_KEY
          valueFrom:
            secretKeyRef:
              name: backend-secrets
              key: hf-api-key
---
apiVersion: v1
kind: Service
metadata:
  name: backend-service
spec:
  selector:
    app: backend
  ports:
    - protocol: TCP
      port: 8000
      targetPort: 8000
  type: ClusterIP
```

### `k8s/frontend-deployment.yaml`
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: intellicoach-frontend:latest
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
spec:
  selector:
    app: frontend
  ports:
    - protocol: TCP
      port: 80
      targetPort: 80
  type: LoadBalancer # Or NodePort for Minikube
```

### Execution Commands

1. **Create Secrets** (for API Keys):
   ```bash
   kubectl create secret generic backend-secrets --from-literal=hf-api-key=YOUR_HUGGINGFACE_KEY
   ```

2. **Apply Manifests**:
   ```bash
   kubectl apply -f k8s/backend-deployment.yaml
   kubectl apply -f k8s/frontend-deployment.yaml
   ```

3. **Verify Status**:
   ```bash
   kubectl get pods
   kubectl get services
   ```
