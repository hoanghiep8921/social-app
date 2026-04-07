Create a new reusable React Native component.

Arguments: $ARGUMENTS (component name, e.g. "Button" or "Card")

Steps:
1. Parse the component name from arguments. If no name given, ask for one.
2. Create the component file at `frontend/src/components/{ComponentName}.js`.
3. Follow the same pattern as existing components (e.g., TodoItem.js):
   - Use functional component with StyleSheet
   - Accept props with destructuring
   - Export as default
4. Report what was created.
