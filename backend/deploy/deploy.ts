import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;

  const threshold = 60; // default pass threshold

  const deployed = await deploy("CryptoQuiz", {
    from: deployer,
    args: [threshold],
    log: true,
  });

  log(`CryptoQuiz contract deployed: ${deployed.address}`);
};

export default func;
func.id = "deploy_cryptoquiz"; // id required to prevent reexecution
func.tags = ["CryptoQuiz"];


