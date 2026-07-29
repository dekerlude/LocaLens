from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from backend.routes import personalize, summary
from backend.maps import router as maps_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("LocalLens backend starting...")
    yield
    # Shutdown
    print("LocalLens backend shutting down...")

app = FastAPI(
    title="LocalLens API",
    description="AI-powered neighborhood score API",
    version="0.1.0",
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(maps_router)
app.include_router(personalize.router)
app.include_router(summary.router)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
