// Jest setup file for PCF control testing

// Mock FileReader for file upload tests
global.FileReader = class FileReader {
  constructor() {
    this.onload = null;
    this.result = null;
  }

  readAsDataURL(file) {
    // Simulate async behavior
    setTimeout(() => {
      this.result = 'data:text/plain;base64,dGVzdA==';
      if (this.onload) {
        this.onload({ target: { result: this.result } });
      }
    }, 0);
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

// Polyfill for DataTransfer (not available in jsdom)
if (typeof DataTransfer === 'undefined') {
  class MockDataTransfer {
    constructor() {
      this._files = [];
      this.items = {
        add: (file) => {
          this._files.push(file);
        }
      };
    }

    get files() {
      // Create a FileList-like object
      const fileList = Object.assign(this._files, {
        item: (index) => this._files[index] || null,
        length: this._files.length
      });
      Object.setPrototypeOf(fileList, FileList.prototype);
      return fileList;
    }
  }
  global.DataTransfer = MockDataTransfer;
}

// Polyfill for DragEvent (not available in jsdom)
if (typeof DragEvent === 'undefined') {
  class MockDragEvent extends Event {
    constructor(type, init = {}) {
      super(type, init);
      this.dataTransfer = init.dataTransfer || null;
    }
  }
  global.DragEvent = MockDragEvent;
}
