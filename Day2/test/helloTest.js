const HelloWorld = artifacts.require("HelloWorld");

contract("HelloWorld", accounts => {
  it("deploys and has initial message", async () => {
    const instance = await HelloWorld.deployed();
    const msg = await instance.message();
    assert.equal(msg, "Hello, world!");
  });

  it("can update message", async () => {
    const instance = await HelloWorld.deployed();
    await instance.setMessage("New message", { from: accounts[0] });
    const msg = await instance.message();
    assert.equal(msg, "New message");
  });
});
