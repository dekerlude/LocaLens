"""Standalone test app for maps module. Run with: uvicorn maps.test_app:app --reload"""

from fastapi import FastAPI
from .routes import router

app = FastAPI(
    title="LocalLens Maps API",
    description="Standalone test app for maps and neighborhood data",
    version="0.1.0",
)

app.include_router(router)


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
