// src/Whiteboard.js
import React, { useEffect, useRef, useState } from 'react';
import { fabric } from 'fabric';
import '../App.css';

const Whiteboard = () => {
  const canvasRef = useRef(null);
  const [fabricCanvas, setFabricCanvas] = useState(null);
  
  // State for toolbar tools
  const [currentColor, setCurrentColor] = useState('#000000');
  const [currentWidth, setCurrentWidth] = useState(5);
  const [activeTool, setActiveTool] = useState('pencil'); // Track active tool

  // Initialize Canvas
  useEffect(() => {
    // 1. Setup Canvas
    const canvas = new fabric.Canvas(canvasRef.current, {
      isDrawingMode: true,
      width: window.innerWidth,
      height: window.innerHeight - 60,
      backgroundColor: 'white',
    });

    // 2. Configure Brush
    canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
    canvas.freeDrawingBrush.width = 5;
    canvas.freeDrawingBrush.color = '#000000';

    setFabricCanvas(canvas);

    // 3. Handle Resize
    const handleResize = () => {
      canvas.setWidth(window.innerWidth);
      canvas.setHeight(window.innerHeight - 60);
      canvas.renderAll();
    };
    window.addEventListener('resize', handleResize);

    // 4. Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.dispose();
    };
  }, []);

  // --- Tool Functions ---

  // Change Color
  const changeColor = (e) => {
    const newColor = e.target.value;
    setCurrentColor(newColor);
    
    if (fabricCanvas) {
      fabricCanvas.freeDrawingBrush.color = newColor;
      
      // Update selected object if exists
      const activeObject = fabricCanvas.getActiveObject();
      if (activeObject) {
        if (activeObject.type === 'i-text') {
           activeObject.set({ fill: newColor });
        } else if (activeObject.type === 'path') {
            activeObject.set({ stroke: newColor });
        } else {
            activeObject.set({ fill: newColor });
        }
        fabricCanvas.renderAll();
      }
    }
  };

  // Change Brush Size
  const changeWidth = (e) => {
    const newWidth = parseInt(e.target.value, 10);
    setCurrentWidth(newWidth);
    if (fabricCanvas) {
      fabricCanvas.freeDrawingBrush.width = newWidth;
    }
  };

  // Enable Drawing (Pencil)
  const enableDrawing = () => {
    if (fabricCanvas) {
      fabricCanvas.isDrawingMode = true;
      setActiveTool('pencil');
    }
  };

  // Enable Move (Selection)
  const enableSelection = () => {
    if (fabricCanvas) {
      fabricCanvas.isDrawingMode = false;
      setActiveTool('select');
    }
  };

  // Add Shapes
  const addShape = (shapeType) => {
    if (!fabricCanvas) return;
    
    // Switch to select mode immediately so we can move the shape
    enableSelection();

    let shape;
    if (shapeType === 'rectangle') {
      shape = new fabric.Rect({
        left: 100, top: 100,
        fill: currentColor,
        width: 100, height: 60,
        rx: 5, ry: 5,
      });
    } else if (shapeType === 'circle') {
      shape = new fabric.Circle({
        left: 200, top: 100,
        fill: currentColor,
        radius: 40,
      });
    }

    fabricCanvas.add(shape);
    fabricCanvas.setActiveObject(shape);
  };

  // --- NEW: Add Text Feature ---
  const addText = () => {
    if (fabricCanvas) {
      enableSelection(); // Switch mode
      
      const text = new fabric.IText('Type here...', {
        left: 300,
        top: 200,
        fontFamily: 'arial',
        fill: currentColor,
        fontSize: 24,
      });

      fabricCanvas.add(text);
      fabricCanvas.setActiveObject(text);
    }
  };

  // --- NEW: Add Sticky Note ---
  const addStickyNote = () => {
     if (fabricCanvas) {
       enableSelection();

       // Create a group (Yellow background + Text)
       const noteColor = '#ffeb3b'; // Classic sticky note yellow
       
       const rect = new fabric.Rect({
         width: 150, height: 150,
         fill: noteColor,
         shadow: 'rgba(0,0,0,0.3) 5px 5px 5px'
       });

       const text = new fabric.IText('Sticky Note', {
         fontFamily: 'Comic Sans MS, sans-serif',
         fontSize: 18,
         fill: '#333',
         left: 10, top: 10,
         width: 130,
         splitByGrapheme: true
       });

       // Group them so they move together
       const group = new fabric.Group([rect, text], {
         left: 100, top: 100,
       });

       fabricCanvas.add(group);
       fabricCanvas.setActiveObject(group);
     }
  };

  // Delete Selected
  const deleteSelected = () => {
    if (fabricCanvas) {
      const activeObjects = fabricCanvas.getActiveObjects();
      if (activeObjects.length) {
        fabricCanvas.discardActiveObject();
        activeObjects.forEach((obj) => {
          fabricCanvas.remove(obj);
        });
      }
    }
  };

  // Clear Board
  const clearBoard = () => {
    if (window.confirm("Clear board?")) {
      fabricCanvas.clear();
      fabricCanvas.backgroundColor = 'white';
    }
  };

  return (
    <div className="App">
      <div className="toolbar">
        <h3>SmartBoard</h3>
        
        {/* Modes */}
        <button className={activeTool === 'pencil' ? 'active' : ''} onClick={enableDrawing}>✏️ Draw</button>
        <button className={activeTool === 'select' ? 'active' : ''} onClick={enableSelection}>✋ Move</button>

        {/* Tools */}
        <div className="tool-group">
            <button onClick={() => addShape('rectangle')}>⬜</button>
            <button onClick={() => addShape('circle')}>🔵</button>
            <button onClick={addText}>🅰️ Text</button>
            <button onClick={addStickyNote}>📝 Sticky</button>
        </div>

        {/* Settings */}
        <div className="tool-group">
          <label>Color</label>
          <input type="color" value={currentColor} onChange={changeColor} />
        </div>

        <div className="tool-group">
          <label>Size</label>
          <input type="range" min="1" max="50" value={currentWidth} onChange={changeWidth} />
        </div>

        {/* Actions */}
        <button onClick={deleteSelected} style={{marginLeft: 'auto'}}>❌ Delete</button>
        <button className="btn-danger" onClick={clearBoard}>🗑️ Clear</button>
      </div>

      <div className="canvas-container">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
};

export default Whiteboard;