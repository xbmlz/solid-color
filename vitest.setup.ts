import '@testing-library/jest-dom'

// jsdom 没有实现 canvas，Checkboard 会调用 getContext('2d')。
// 源码在 ctx 为 null 时已安全返回，这里直接返回 null，
// 避免 jsdom 打出大量 "Not implemented" 报错。
HTMLCanvasElement.prototype.getContext = (() => null) as any
