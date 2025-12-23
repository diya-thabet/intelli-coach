# Kubernetes Commands ☸️

## 1. Setup Secrets
First, ensure you have your Hugging Face API key ready.

```bash
kubectl create secret generic backend-secrets --from-literal=hf-api-key=YOUR_API_KEY_HERE
```

## 2. Deploy Services
Apply the manifests to create deployments and services.

```bash
kubectl apply -f backend.yaml
kubectl apply -f frontend.yaml
```

## 3. Verify Status
Check if pods are running.

```bash
kubectl get pods
```

## 4. Port Forwarding (Accessing the App)
To allow your local Frontend (or browser) to talk to the K8s Backend, you need to forward the port.

```bash
# Forward Backend port 8000
./port_forward.sh
```

Or manually:
```bash
kubectl port-forward svc/backend-service 8000:8000
```
