import sys
import bpy
import os

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def import_model(filepath):
    ext = filepath.lower().split('.')[-1]
    if ext == 'obj':
        bpy.ops.import_scene.obj(filepath=filepath)
    elif ext == 'stl':
        bpy.ops.import_mesh.stl(filepath=filepath)
    elif ext in ['gltf', 'glb']:
        bpy.ops.import_scene.gltf(filepath=filepath)
    else:
        print(f"Unsupported format: {ext}")
        sys.exit(1)

def export_glb(filepath):
    bpy.ops.export_scene.gltf(filepath=filepath, export_format='GLB')

def main():
    argv = sys.argv
    try:
        index = argv.index("--") + 1
    except ValueError:
        print("Usage: blender --background --python convert_to_glb.py -- <input_file> <output_file>")
        sys.exit(1)
        
    if len(argv) < index + 2:
        print("Input and output path required.")
        sys.exit(1)
        
    input_file = argv[index]
    output_file = argv[index + 1]

    if not os.path.exists(input_file):
        print(f"File not found: {input_file}")
        sys.exit(1)

    clear_scene()
    
    try:
        import_model(input_file)
        export_glb(output_file)
        print(f"Successfully converted {input_file} to {output_file}")
    except Exception as e:
        print(f"Failed to convert: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()
