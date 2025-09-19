# 🏥 FHIR Data Query Tool

A modern, web-based tool for querying FHIR (Fast Healthcare Interoperability Resources) data from various FHIR servers. This tool provides an intuitive interface to search, retrieve, and explore FHIR resources with support for both JSON and table views.

## ✨ Features

- **🌐 Modern Web Interface**: Clean, responsive design that works on desktop and mobile
- **🔍 Flexible Search**: Query any FHIR resource type with custom search parameters
- **📊 Multiple View Modes**: Switch between JSON and table views for better data visualization
- **🔗 Multi-Server Support**: Connect to any FHIR server (HAPI, Azure, AWS, etc.)
- **🔐 API Key Support**: Secure authentication with API keys
- **💾 Settings Persistence**: Automatically saves your server preferences
- **🚀 Easy Setup**: One-command startup with Python's built-in server

## 🚀 Quick Start

### Prerequisites

- **Python 3.6+** (usually pre-installed on macOS and Linux)
- A modern web browser (Chrome, Firefox, Safari, Edge)

### Installation & Setup

1. **Download the files** to a directory on your computer
2. **Open Terminal/Command Prompt** and navigate to the directory
3. **Start the server** using one of these methods:

#### Method 1: Quick Start (Recommended)
```bash
./start_server.sh
```

#### Method 2: Direct Python Command
```bash
python3 server.py
# or
python server.py
```

#### Method 3: Python HTTP Server (Basic)
```bash
python3 -m http.server 8000
```

4. **Open your browser** and go to `http://localhost:8000`

## 📖 Usage Guide

### 1. Configure Server Settings

- **FHIR Server URL**: Enter the base URL of your FHIR server
  - Default: `https://hapi.fhir.org/baseR4` (public test server)
  - Examples:
    - HAPI FHIR: `https://hapi.fhir.org/baseR4`
    - Azure FHIR: `https://your-fhir-server.azurehealthcareapis.com`
    - AWS HealthLake: `https://your-fhir-server.healthlake.us-east-1.amazonaws.com`

- **API Key**: Enter your API key if the server requires authentication

### 2. Search Resources

1. **Select Resource Type**: Choose from common FHIR resources (Patient, Observation, etc.)
2. **Add Search Parameters** (optional): Use FHIR search syntax
   - Example: `name=John&birthdate=1990-01-01`
   - Example: `status=active&category=vital-signs`
3. **Set Count**: Maximum number of results to return (1-100)
4. **Click "Search Resources"**

### 3. Get Specific Resource

1. **Select Resource Type**
2. **Enter Resource ID**: The specific ID of the resource you want
3. **Click "Get by ID"**

### 4. View Results

- **JSON View**: Raw FHIR JSON data (default)
- **Table View**: Formatted table with common fields extracted
- **Switch Views**: Use the toggle buttons to change display mode

## 🔧 Advanced Usage

### Search Parameters

The tool supports all standard FHIR search parameters. Here are some examples:

#### Patient Search
```
name=Smith
birthdate=1990-01-01
gender=male
identifier=12345
```

#### Observation Search
```
status=final
category=vital-signs
code=http://loinc.org|29463-7
subject=Patient/123
```

#### Condition Search
```
clinical-status=active
code=http://snomed.info/sct|44054006
subject=Patient/123
```

### Supported FHIR Servers

- **HAPI FHIR** (Public): `https://hapi.fhir.org/baseR4`
- **Azure Health Data Services**: Your Azure FHIR endpoint
- **AWS HealthLake**: Your HealthLake endpoint
- **Google Cloud Healthcare API**: Your Google FHIR endpoint
- **Local FHIR Servers**: `http://localhost:8080/fhir`

## 🛠️ Troubleshooting

### Common Issues

#### "CORS Error" or "Network Error"
- **Solution**: Make sure you're accessing the tool through the local server (`http://localhost:8000`), not by opening the HTML file directly
- **Check**: Verify the server is running and you see the startup message

#### "HTTP 404" or "Server Not Found"
- **Solution**: Check that the FHIR server URL is correct and accessible
- **Test**: Try accessing the server URL directly in your browser

#### "HTTP 401" or "Unauthorized"
- **Solution**: Check if the server requires an API key and enter it in the settings
- **Check**: Verify the API key is correct and has proper permissions

#### "No Results Found"
- **Solution**: Try different search parameters or check if the server has data
- **Test**: Try searching for a specific resource ID if you know one

### Server Options

The Python server supports several command-line options:

```bash
python3 server.py --help
```

Options:
- `--port PORT`: Specify port number (default: 8000)
- `--host HOST`: Specify host address (default: localhost)
- `--no-browser`: Don't automatically open browser

Examples:
```bash
python3 server.py --port 9000
python3 server.py --host 0.0.0.0 --port 8080
python3 server.py --no-browser
```

## 📁 File Structure

```
fhir/
├── index.html          # Main web interface
├── styles.css          # CSS styling
├── script.js           # JavaScript functionality
├── server.py           # Python web server
├── start_server.sh     # Quick start script
└── README.md           # This documentation
```

## 🔒 Security Notes

- **API Keys**: Never share your API keys or commit them to version control
- **Local Server**: The server runs locally and only serves files from your computer
- **CORS**: The server adds CORS headers to allow FHIR API calls from the browser
- **HTTPS**: For production FHIR servers, always use HTTPS URLs

## 🤝 Contributing

This is a simple, self-contained tool. To modify or extend it:

1. Edit the HTML, CSS, or JavaScript files as needed
2. Test your changes by restarting the server
3. The tool automatically reloads when you refresh the browser

## 📚 FHIR Resources

- [FHIR Specification](https://www.hl7.org/fhir/)
- [FHIR Search Parameters](https://www.hl7.org/fhir/search.html)
- [HAPI FHIR Server](https://hapifhir.io/)
- [FHIR R4 Resources](https://www.hl7.org/fhir/resourcelist.html)

## 🆘 Support

If you encounter issues:

1. Check the browser console for JavaScript errors (F12 → Console)
2. Verify the FHIR server is accessible and returns valid FHIR data
3. Try with a different FHIR server (like HAPI FHIR) to test connectivity
4. Check that all required files are present in the directory

## 📄 License

This tool is provided as-is for educational and development purposes. Feel free to modify and use as needed.

---

**Happy FHIR Querying! 🏥✨**
