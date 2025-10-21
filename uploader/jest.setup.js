// Jest setup file for PCF control testing

// Mock FileReader for file upload tests
global.FileReader = class FileReader {
  readAsDataURL(file) {
    this.onload({ target: { result: 'data:text/plain;base64,dGVzdA==' } });
  }
};

// Mock alert and confirm
global.alert = jest.fn();
global.confirm = jest.fn(() => true);

// Add custom matchers if needed
expect.extend({
  toBeInDOM(received) {
    const pass = document.body.contains(received);
    return {
      pass,
      message: () => pass
        ? `Expected element not to be in DOM`
        : `Expected element to be in DOM`
    };
  }
});
