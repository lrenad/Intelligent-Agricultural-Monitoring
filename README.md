# AgriAi Project

## Prerequisites
- Python (3.x recommended)
- CUDA Toolkit (for GPU use)
- pip or conda package manager

## Installation

1. Clone the repository
```bash
git clone https://github.com/SarahAlshaikhmohammed/AgriAi.git
cd AgriAi
```

2. Create a virtual environment

Using Terminal:
```bash
python -m venv agriai
```

Using Anaconda:
```bash
conda create --name agriai
```

3. Activate the virtual environment

On Anaconda:
```bash
conda activate agriai
```

On Windows:
```bash
agriai\scripts\activate
```

On Linux:
```bash
source agriai\bin\activate
```

4. Install CUDA Toolkit
- Download and install CUDA Toolkit from the [official NVIDIA site](https://developer.nvidia.com/cuda-toolkit)
- Choose the version compatible with your system

5. Install PyTorch and Dependencies
```bash
# For CUDA (GPU) version:
pip3 install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cuda
# OR for CPU-only version:
pip3 install torch torchvision torchaudio
```

6. Install Required Packages
```bash
pip install -r requirements.txt
```

## Important Notes
- The virtual environment name 'agriai' can be changed to your preferred name
- Ensure all dependencies are installed before running the code
- If using GPU, make sure your CUDA version is compatible with your PyTorch installation

## Troubleshooting
If you encounter any issues during installation:
1. Verify that Python is correctly installed by running `python --version`
2. For GPU users, ensure CUDA Toolkit is properly set up
3. Check that your virtual environment is activated before installing packages
4. If you encounter compatibility issues, check PyTorch's official website for the recommended CUDA version for your PyTorch installation
