import {
  system,
  world,
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus,
  GameMode,
  PlayerPermissionLevel,
  Entity,
  Player,
  Dimension,
} from "@minecraft/server";
import {
  ActionFormData,
  CustomForm,
  MessageBox,
  MessageFormData,
  ModalFormData,
  ObservableBoolean,
  ObservableString,
} from "@minecraft/server-ui";

///Function and default config

const DEFAULT_CONFIG = {
  "dd:isNetherEnabled": true,
  "dd:netherMsg": "You are not allowed to enter the Nether.",
  "dd:netherTimer": 6,
  "dd:netherMsgToggle": true,
  "dd:netherMsgTimer": 2,
  "dd:netherTpToggle": true,

  "dd:isEndEnabled": true,
  "dd:endMsg": "You are not allowed to enter the End.",
  "dd:endTimer": 6,
  "dd:endMsgToggle": true,
  "dd:endMsgTimer": 2,
  "dd:endTpToggle": true,

  "dd:isoDimEnabled": true,
  "dd:oDimMsg": "You are not allowed to enter another dimension.",
  "dd:oDimTimer": 6,
  "dd:oDimMsgToggle": true,
  "dd:oDimMsgTimer": 2,
  "dd:oDimTpToggle": true,
};

function $FbootConfig() {
  for (const [key, value] of Object.entries(DEFAULT_CONFIG)) {
    if (world.getDynamicProperty(key) === undefined) {
      world.setDynamicProperty(key, value);
    }
  }
}

function $FblockTpChecker(
  $subject: Player,
  $target: string,
  $fromx: number,
  $fromy: number,
  $fromz: number,
  $fromDim: Dimension,
) {
  let $blockCheck1 = world
    .getDimension("minecraft:overworld")
    .getBlock({ x: $fromx + 1, y: $fromy, z: $fromz })?.type.id;
  let $blockCheck2 = world
    .getDimension("minecraft:overworld")
    .getBlock({ x: $fromx - 1, y: $fromy, z: $fromz })?.type.id;
  let $blockCheck3 = world
    .getDimension("minecraft:overworld")
    .getBlock({ x: $fromx, y: $fromy, z: $fromz + 1 })?.type.id;
  let $blockCheck4 = world
    .getDimension("minecraft:overworld")
    .getBlock({ x: $fromx, y: $fromy, z: $fromz - 1 })?.type.id;
  switch ($target) {
    case $blockCheck1:
      $subject.teleport(
        { x: $fromx + 1, y: $fromy + 1, z: $fromz },
        { dimension: $fromDim },
      );
      //console.warn("OK debug 1");
      break;
    case $blockCheck2:
      $subject.teleport(
        { x: $fromx - 1, y: $fromy + 1, z: $fromz },
        { dimension: $fromDim },
      );
      //console.warn("OK debug 2");
      break;
    case $blockCheck3:
      $subject.teleport(
        { x: $fromx, y: $fromy + 1, z: $fromz + 1 },
        { dimension: $fromDim },
      );
      //console.warn("OK debug 3");
      break;
    case $blockCheck4:
      $subject.teleport(
        { x: $fromx, y: $fromy + 1, z: $fromz - 1 },
        { dimension: $fromDim },
      );
      //console.warn("OK debug 4");
      break;
    default:
      $subject.teleport(
        { x: $fromx, y: $fromy + 1, z: $fromz - 2 },
        { dimension: $fromDim },
      );
    //console.warn("OK debug Default" + $blockCheck1 + $blockCheck2 + $blockCheck3 + $blockCheck4);
  }
}
///
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerEnum("dd:about", ["about"]);
  customCommandRegistry.registerCommand(
    {
      name: "dd:ddisabler",
      description: "Enable or disable the restriction.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
      optionalParameters: [
        { name: "dd:about", type: CustomCommandParamType.Enum },
      ],
    },
    (origin) => {

      ///MAIN MENU LAYOUT
      let $mainform = new ActionFormData();
      $mainform.title("Dimension Disabler Menu");
      $mainform.body("Select an Option");
      $mainform.button("Nether");
      $mainform.button("End");
      $mainform.button("Other dimensions");
      $mainform.button("Status");

      ///NETHER MENU LAYOUT
      let $netherMenu = new ModalFormData();
      $netherMenu.title("Nether Restrictions");
      $netherMenu.toggle("Enable Restriction?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:isNetherEnabled")),
        tooltip: "Enables movement and gamemode restriction on the Nether",
      });
      $netherMenu.toggle("Enable Teleporting back?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:netherTpToggle")),
        tooltip: "Enables teleporting back to the overworld",
      });
      $netherMenu.textField(
        "Time until teleport:",
        String(world.getDynamicProperty("dd:netherTimer")),
        { defaultValue: String(world.getDynamicProperty("dd:netherTimer")) },
      );
      $netherMenu.toggle("Show Message?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:netherMsgToggle")),
        tooltip: "Enables showing the restriction message",
      });
      $netherMenu.textField(
        "Time until show messsage:",
        String(world.getDynamicProperty("dd:netherMsgTimer")),
        { defaultValue: String(world.getDynamicProperty("dd:netherMsgTimer")) },
      );
      $netherMenu.textField(
        "Message to show:",
        String(world.getDynamicProperty("dd:netherMsg")),
        { defaultValue: String(world.getDynamicProperty("dd:netherMsg")) },
      );

      /// END MENU LAYOUT
      let $endMenu = new ModalFormData();
      $endMenu.title("End Restrictions");
      $endMenu.toggle("Enable Restriction?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:isEndEnabled")),
        tooltip: "Enables movement and gamemode restriction on the End",
      });
      $endMenu.toggle("Enable Teleporting back?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:endTpToggle")),
        tooltip: "Enables teleporting back to the overworld",
      });
      $endMenu.textField(
        "Time until teleport:",
        String(world.getDynamicProperty("dd:endTimer")),
        { defaultValue: String(world.getDynamicProperty("dd:endTimer")) },
      );
      $endMenu.toggle("Show Message?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:endMsgToggle")),
        tooltip: "Enables showing the restriction message",
      });
      $endMenu.textField(
        "Time until show messsage:",
        String(world.getDynamicProperty("dd:endMsgTimer")),
        { defaultValue: String(world.getDynamicProperty("dd:endMsgTimer")) },
      );
      $endMenu.textField(
        "Message to show:",
        String(world.getDynamicProperty("dd:endMsg")),
        { defaultValue: String(world.getDynamicProperty("dd:endMsg")) },
      );

      /// OTHER DIMENSIONS FORM LAYOUT
      let $oDimMenu = new ModalFormData();
      $oDimMenu.title("Other Dimensions Restrictions");
      $oDimMenu.toggle("Enable Restriction?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:isODimEnabled")),
        tooltip: "Enables movement and gamemode restriction on another dimensions",
      });
      $oDimMenu.toggle("Enable Teleporting back?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:oDimTpToggle")),
        tooltip: "Enables teleporting back to the overworld",
      });
      $oDimMenu.textField(
        "Time until teleport:",
        String(world.getDynamicProperty("dd:oDimTimer")),
        { defaultValue: String(world.getDynamicProperty("dd:oDimTimer")) },
      );
      $oDimMenu.toggle("Show Message?", {
        defaultValue: Boolean(world.getDynamicProperty("dd:oDimMsgToggle")),
        tooltip: "Enables showing the restriction message",
      });
      $oDimMenu.textField(
        "Time until show messsage:",
        String(world.getDynamicProperty("dd:oDimMsgTimer")),
        { defaultValue: String(world.getDynamicProperty("dd:oDimMsgTimer")) },
      );
      $oDimMenu.textField(
        "Message to show:",
        String(world.getDynamicProperty("dd:oDimMsg")),
        { defaultValue: String(world.getDynamicProperty("dd:oDimMsg")) },
      );

      /// STATUS FORM LAYOUT
      let $statusMenu = new MessageFormData();
      $statusMenu.title("Restriction Status ");
      $statusMenu.body(
        "RESTRICTION STATUS:\n\n" +
          "Nether: " +
          world.getDynamicProperty("dd:isNetherEnabled") +
          "\n" +
          "Teleport: " +
          world.getDynamicProperty("dd:netherTpToggle") +
          "\n" +
          "Teleport timer: " +
          world.getDynamicProperty("dd:netherTimer") +
          " seconds." +
          "\n" +
          "Message: " +
          world.getDynamicProperty("dd:netherMsg") +
          "\n" +
          "Message timer: " +
          world.getDynamicProperty("dd:netherMsgTimer") +
          " seconds." +
          "\n\n" +
          "End: " +
          world.getDynamicProperty("dd:isEndEnabled") +
          "\n" +
          "Teleport: " +
          world.getDynamicProperty("dd:endTpToggle") +
          "\n" +
          "Teleport timer: " +
          world.getDynamicProperty("dd:endTimer") +
          " seconds." +
          "\n" +
          "Message: " +
          world.getDynamicProperty("dd:endMsg") +
          "\n" +
          "Message timer: " +
          world.getDynamicProperty("dd:endMsgTimer") +
          " seconds." +
          "\n\n" +
          "Addon made by: Redmond Limited Co.",
      );
      $statusMenu.button1("Done");
      $statusMenu.button2("Someone got stuck?");
      ///
      let $player: Player = origin.sourceEntity as Player;
      if ($player.playerPermissionLevel === PlayerPermissionLevel.Operator) {
        system.run(() => {
          /// NETHER FORM

          let $netherMainToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:isNetherEnabled")),
            { clientWritable: true },
          );
          $netherMainToggle.subscribe(() => {
            world.setDynamicProperty(
              "dd:isNetherEnabled",
              $netherMainToggle.getData(),
            );
            if ($netherMainToggle.getData() === false) {
              $netherTpToggle.setData(false);
              $netherMsgToggle.setData(false);
            }
          });

          let $netherTpToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:netherTpToggle")),
            { clientWritable: true },
          );
          $netherTpToggle.subscribe(() => {
            world.setDynamicProperty(
              "dd:netherTpToggle",
              $netherTpToggle.getData(),
            );
          });
          let $netherTpTime = new ObservableString(
            String(world.getDynamicProperty("dd:netherTimer")),
            { clientWritable: true },
          );
          $netherTpTime.subscribe(() => {
            world.setDynamicProperty("dd:netherTimer", $netherTpTime.getData());
          });
          let $netherMsgToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:netherMsgToggle")),
            { clientWritable: true },
          );
          $netherMsgToggle.subscribe(() => {
            world.setDynamicProperty(
              "dd:netherMsgToggle",
              $netherMsgToggle.getData(),
            );
          });
          let $netherMsgTimer = new ObservableString(
            String(world.getDynamicProperty("dd:netherMsgTimer")),
            { clientWritable: true },
          );
          $netherMsgTimer.subscribe(() => {
            world.setDynamicProperty(
              "dd:netherMsgTimer",
              $netherMsgTimer.getData(),
            );
          });
          let $netherMsg = new ObservableString(
            String(world.getDynamicProperty("dd:netherMsg")),
            { clientWritable: true },
          );
          $netherMsg.subscribe(() => {
            world.setDynamicProperty("dd:netherMsg", $netherMsg.getData());
          });

          let $netherForm = new CustomForm($player, "The Nether settings");
          $netherForm.toggle("Enable restriction?", $netherMainToggle, {
            description: "Turns ON/OFF the restriction.",
          });
          $netherForm.toggle("Enable teleport.", $netherTpToggle, {
            visible: $netherMainToggle,
            description: "Enables the teleporting back to the overworld.",
          });
          $netherForm.textField("Time until teleport:", $netherTpTime, {
            visible: $netherTpToggle,
            description: "Time in seconds until the teleport happens.",
          });
          $netherForm.toggle("Show message.", $netherMsgToggle, {
            visible: $netherMainToggle,
            description:
              "Enables the message to the players who joins the dimension.",
          });
          $netherForm.textField(
            "Time until show the message:",
            $netherMsgTimer,
            {
              visible: $netherMsgToggle,
              description: "Time in seconds until the message shows.",
            },
          );
          $netherForm.textField("Message to show:", $netherMsg, {
            visible: $netherMsgToggle,
            description:
              'Write the message to show, you can use "§" for text formatting.',
          });
          $netherForm.closeButton();

          ///END FORM

          let $endMainToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:isEndEnabled")),
            { clientWritable: true },
          );
          $endMainToggle.subscribe(() => {
            world.setDynamicProperty(
              "dd:isEndEnabled",
              $endMainToggle.getData(),
            );
            if ($endMainToggle.getData() === false) {
              $endTpToggle.setData(false);
              $endMsgToggle.setData(false);
            }
          });

          let $endTpToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:endTpToggle")),
            { clientWritable: true },
          );
          $endTpToggle.subscribe(() => {
            world.setDynamicProperty("dd:endTpToggle", $endTpToggle.getData());
          });
          let $endTpTime = new ObservableString(
            String(world.getDynamicProperty("dd:endTimer")),
            { clientWritable: true },
          );
          $endTpTime.subscribe(() => {
            world.setDynamicProperty("dd:endTimer", $endTpTime.getData());
          });
          let $endMsgToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:endMsgToggle")),
            { clientWritable: true },
          );
          $endMsgToggle.subscribe(() => {
            world.setDynamicProperty(
              "dd:endMsgToggle",
              $endMsgToggle.getData(),
            );
          });
          let $endMsgTimer = new ObservableString(
            String(world.getDynamicProperty("dd:endMsgTimer")),
            { clientWritable: true },
          );
          $endMsgTimer.subscribe(() => {
            world.setDynamicProperty("dd:endMsgTimer", $endMsgTimer.getData());
          });
          let $endMsg = new ObservableString(
            String(world.getDynamicProperty("dd:endMsg")),
            { clientWritable: true },
          );
          $endMsg.subscribe(() => {
            world.setDynamicProperty("dd:endMsg", $endMsg.getData());
          });

          let $endForm = new CustomForm($player, "The End settings");
          $endForm.toggle("Enable restriction?", $endMainToggle, {
            description: "Turns ON/OFF the restriction.",
          });
          $endForm.toggle("Enable teleport.", $endTpToggle, {
            visible: $endMainToggle,
            description: "Enables the teleporting back to the overworld.",
          });
          $endForm.textField("Time until teleport:", $endTpTime, {
            visible: $endTpToggle,
            description: "Time in seconds until the teleport happens.",
          });
          $endForm.toggle("Show message.", $endMsgToggle, {
            visible: $endMainToggle,
            description:
              "Enables the message to the players who joins the dimension.",
          });
          $endForm.textField("Time until show the message:", $endMsgTimer, {
            visible: $endMsgToggle,
            description: "Time in seconds until the message shows.",
          });
          $endForm.textField("Message to show:", $endMsg, {
            visible: $endMsgToggle,
            description:
              'Write the message to show, you can use "§" for text formatting.',
          });
          $endForm.closeButton();

          /// OTHER DIMENSIONS FORM

          let $oDimMainToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:isoDimEnabled")),
            { clientWritable: true },
          );
          $oDimMainToggle.subscribe(() => {
            world.setDynamicProperty(
              "dd:isoDimEnabled",
              $oDimMainToggle.getData(),
            );
            if ($oDimMainToggle.getData() === false) {
              $oDimTpToggle.setData(false);
              $oDimMsgToggle.setData(false);
            }
          });

          let $oDimTpToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:oDimTpToggle")),
            { clientWritable: true },
          );
          $oDimTpToggle.subscribe(() => {
            world.setDynamicProperty("dd:oDimTpToggle", $oDimTpToggle.getData());
          });
          let $oDimTpTime = new ObservableString(
            String(world.getDynamicProperty("dd:oDimTimer")),
            { clientWritable: true },
          );
          $oDimTpTime.subscribe(() => {
            world.setDynamicProperty("dd:oDimTimer", $oDimTpTime.getData());
          });
          let $oDimMsgToggle = new ObservableBoolean(
            Boolean(world.getDynamicProperty("dd:oDimMsgToggle")),
            { clientWritable: true },
          );
          $oDimMsgToggle.subscribe(() => {
            world.setDynamicProperty(
              "dd:oDimMsgToggle",
              $oDimMsgToggle.getData(),
            );
          });
          let $oDimMsgTimer = new ObservableString(
            String(world.getDynamicProperty("dd:oDimMsgTimer")),
            { clientWritable: true },
          );
          $oDimMsgTimer.subscribe(() => {
            world.setDynamicProperty("dd:oDimMsgTimer", $oDimMsgTimer.getData());
          });
          let $oDimMsg = new ObservableString(
            String(world.getDynamicProperty("dd:oDimMsg")),
            { clientWritable: true },
          );
          $oDimMsg.subscribe(() => {
            world.setDynamicProperty("dd:oDimMsg", $oDimMsg.getData());
          });

          let $oDimForm = new CustomForm($player, "Other dimensions settings");
          $oDimForm.toggle("Enable restriction?", $oDimMainToggle, {
            description: "Turns ON/OFF the restriction.",
          });
          $oDimForm.toggle("Enable teleport.", $oDimTpToggle, {
            visible: $oDimMainToggle,
            description: "Enables the teleporting back to the overworld.",
          });
          $oDimForm.textField("Time until teleport:", $oDimTpTime, {
            visible: $oDimTpToggle,
            description: "Time in seconds until the teleport happens.",
          });
          $oDimForm.toggle("Show message.", $oDimMsgToggle, {
            visible: $oDimMainToggle,
            description:
              "Enables the message to the players who joins the dimension.",
          });
          $oDimForm.textField("Time until show the message:", $oDimMsgTimer, {
            visible: $oDimMsgToggle,
            description: "Time in seconds until the message shows.",
          });
          $oDimForm.textField("Message to show:", $oDimMsg, {
            visible: $oDimMsgToggle,
            description:
              'Write the message to show, you can use "§" for text formatting.',
          });
          $oDimForm.closeButton();

          ///STATUS FORM

          let $statusForm = new CustomForm($player, "Restriction Status");
          $statusForm.divider();
          $statusForm.label(
            "Nether: " +
              world.getDynamicProperty("dd:isNetherEnabled") +
              "\n" +
              "Teleport: " +
              world.getDynamicProperty("dd:netherTpToggle") +
              "\n" +
              "Teleport timer: " +
              world.getDynamicProperty("dd:netherTimer") +
              " seconds." +
              "\n" +
              "Message: " +
              world.getDynamicProperty("dd:netherMsg") +
              "\n" +
              "Message timer: " +
              world.getDynamicProperty("dd:netherMsgTimer") +
              " seconds.",
          );
          $statusForm.divider();
          $statusForm.label(
            "End: " +
              world.getDynamicProperty("dd:isEndEnabled") +
              "\n" +
              "Teleport: " +
              world.getDynamicProperty("dd:endTpToggle") +
              "\n" +
              "Teleport timer: " +
              world.getDynamicProperty("dd:endTimer") +
              " seconds." +
              "\n" +
              "Message: " +
              world.getDynamicProperty("dd:endMsg") +
              "\n" +
              "Message timer: " +
              world.getDynamicProperty("dd:endMsgTimer") +
              " seconds.",
          );
          $statusForm.divider();
          $statusForm.label(
            "Other dimensions: " +
              world.getDynamicProperty("dd:isoDimEnabled") +
              "\n" +
              "Teleport: " +
              world.getDynamicProperty("dd:oDimTpToggle") +
              "\n" +
              "Teleport timer: " +
              world.getDynamicProperty("dd:oDimTimer") +
              " seconds." +
              "\n" +
              "Message: " +
              world.getDynamicProperty("dd:oDimMsg") +
              "\n" +
              "Message timer: " +
              world.getDynamicProperty("dd:oDimMsgTimer") +
              " seconds.",
          );
          $statusForm.spacer();
          $statusForm.divider();
          $statusForm.label("Addon made by: Redmond Limited Co.");

          /// MAIN FORM

          let $newform = new CustomForm($player, "Dimension Disabler");
          $newform.label("Select an option:");
          $newform.divider();
          $newform.button("The Nether.", () => {
            $newform.close();
            system.runTimeout(() => {
              $netherForm.show().then(() => {
                $newform.show();
              });
            }, 1);
          });
          $newform.button("The End.", () => {
            $newform.close();
            system.runTimeout(() => {
              $endForm.show().then(() => {
                $newform.show();
              });
            }, 1);
          });
          $newform.button("Other dimensions.", () => {
            $newform.close();
            system.runTimeout(() => {
              $oDimForm.show().then(() => {
                $newform.show();
              });
            }, 1);
          });
          $newform.button("Status.", () => {
            $newform.close();
            system.runTimeout(() => {
              $statusForm.show().then(() => {
                $newform.show();
              });
            }, 1);
          });
          $newform.divider();
          $newform.show();
        });
      } else {
        return {
          status: CustomCommandStatus.Failure,
          message: "§l[dDisaber]>>§r§c Permission error",
        };
      }
    },
  );
});
world.afterEvents.worldLoad.subscribe(() => {
  /*
    if (world.getDynamicProperty("dd:version") === undefined || world.getDynamicProperty("dd:version") !== "1.5.0") {

        //Version set
        world.setDynamicProperty("dd:version", "1.5.0");

        //Nether variables set
        world.setDynamicProperty("dd:isNetherEnabled", true);
        world.setDynamicProperty("dd:netherMsg", "You are not allowed to enter the Nether.");
        world.setDynamicProperty("dd:netherTimer", 6);
        world.setDynamicProperty("dd:netherMsgToggle", true);
        world.setDynamicProperty("dd:netherMsgTimer", 2);
        world.setDynamicProperty("dd:netherTpToggle", true);

        //End variables set
        world.setDynamicProperty("dd:isEndEnabled", true);
        world.setDynamicProperty("dd:endMsg", "You are not allowed to enter the End.");
        world.setDynamicProperty("dd:endTimer", 6);
        world.setDynamicProperty("dd:endMsgToggle", true);
        world.setDynamicProperty("dd:endMsgTimer", 2);
        world.setDynamicProperty("dd:endTpToggle", true);

        //Other dimensions variables set
        world.setDynamicProperty("dd:isODimEnabled", true);
        world.setDynamicProperty("dd:oDimMsg", "You are not allowed to enter another dimensions.");
        world.setDynamicProperty("dd:oDimTimer", 6);
        world.setDynamicProperty("dd:oDimMsgToggle", true);
        world.setDynamicProperty("dd:oDimMsgTimer", 2);
        world.setDynamicProperty("dd:oDimTpToggle", true);

        console.warn("Config not found or deprecated, resetting values.");
    }*/
  $FbootConfig();
  console.warn("Configuration initialized.");
});
world.afterEvents.playerSpawn.subscribe((eventData) => {
  if (
    eventData.player.getDynamicProperty("dd:teleported") === "nether" ||
    "end" ||
    "other"
  ) {
    let $resCheck = eventData.player.getDynamicProperty("dd:isRestricted");
    let $tpPendantCheck = eventData.player.getDynamicProperty("dd:isTpPendant");
    let $posx = Number(eventData.player.getDynamicProperty("dd:fromLocX"));
    let $posy = Number(eventData.player.getDynamicProperty("dd:fromLocY"));
    let $posz = Number(eventData.player.getDynamicProperty("dd:fromLocZ"));
    let $dim = world.getDimension("minecraft:overworld");
    if ($resCheck === true) {
      eventData.player.inputPermissions.setPermissionCategory(2, false);
    }
    if (
      $tpPendantCheck === "nether" &&
      world.getDynamicProperty("dd:netherTpToggle") === true
    ) {
      eventData.player.teleport(
        { x: $posx, y: $posy, z: $posz },
        { dimension: $dim },
      );
    }
    if (
      $tpPendantCheck === "end" &&
      world.getDynamicProperty("dd:endTpToggle") === true
    ) {
      eventData.player.teleport(
        { x: $posx, y: $posy + 2, z: $posz },
        { dimension: $dim },
      );
      system.runTimeout(() => {
        $FblockTpChecker(
          eventData.player,
          "minecraft:end_portal_frame",
          $posx,
          $posy,
          $posz,
          $dim,
        );
      }, 5);
    }
    if (
      $tpPendantCheck === "other" &&
      world.getDynamicProperty("dd:oDimTpToggle") === true
    ) {
      eventData.player.teleport(
        { x: $posx, y: $posy, z: $posz },
        { dimension: $dim },
      );
    }
  }
});
world.afterEvents.playerDimensionChange.subscribe((eventData) => {
  ///Player and world variables

  const player = eventData.player;
  const $from = eventData.fromDimension.id;
  const $fromDim = eventData.fromDimension;
  const $fromLoc = eventData.fromLocation;
  const $fromx = eventData.fromLocation.x;
  const $fromy = eventData.fromLocation.y;
  const $fromz = eventData.fromLocation.z;
  const $to = eventData.toDimension.id;
  const $spawnPointx = Number(eventData.player.getSpawnPoint()?.x);
  const $spawnPointy = Number(eventData.player.getSpawnPoint()?.y);
  const $spawnPointz = Number(eventData.player.getSpawnPoint()?.z);
  const $spawnPointDim = eventData.player.getSpawnPoint()?.dimension;
  const $worldSpawnx = Number(world.getDefaultSpawnLocation().x);
  const $worldSpawny = Number(world.getDefaultSpawnLocation().y);
  const $worldSpawnz = Number(world.getDefaultSpawnLocation().z);

  ///Nether Variables

  let $netherEnabled = Boolean(world.getDynamicProperty("dd:isNetherEnabled"));
  let $netherMsg = String(world.getDynamicProperty("dd:netherMsg"));
  let $netherTimer = Number(world.getDynamicProperty("dd:netherTimer"));
  let $netherMsgTimer = Number(world.getDynamicProperty("dd:netherMsgTimer"));
  let $netherTpToggle = Boolean(world.getDynamicProperty("dd:netherTpToggle"));
  let $netherMsgToggle = Boolean(
    world.getDynamicProperty("dd:netherMsgToggle"),
  );

  ///End Variables

  let $endEnabled = Boolean(world.getDynamicProperty("dd:isEndEnabled"));
  let $endMsg = String(world.getDynamicProperty("dd:endMsg"));
  let $endTimer = Number(world.getDynamicProperty("dd:endTimer"));
  let $endMsgTimer = Number(world.getDynamicProperty("dd:endMsgTimer"));
  let $endTpToggle = Boolean(world.getDynamicProperty("dd:endTpToggle"));
  let $endMsgToggle = Boolean(world.getDynamicProperty("dd:endMsgToggle"));

  ///Other Dimensions Variables

  let $oDimEnabled = Boolean(world.getDynamicProperty("dd:oDimEnabled"));
  let $oDimMsg = String(world.getDynamicProperty("dd:oDimMsg"));
  let $oDimTimer = Number(world.getDynamicProperty("dd:oDimTimer"));
  let $oDimMsgTimer = Number(world.getDynamicProperty("dd:oDimMsgTimer"));
  let $oDimTpToggle = Boolean(world.getDynamicProperty("dd:oDimTpToggle"));
  let $oDimMsgToggle = Boolean(world.getDynamicProperty("dd:oDimMsgToggle"));

  if ($from === "minecraft:overworld") {
    //Other dimensions restrictions
    if (
      ($oDimEnabled === true && $to !== "minecraft:nether") ||
      $to !== "minecraft:the_end"
    ) {
      eventData.player.inputPermissions.setPermissionCategory(2, false);
      eventData.player.setGameMode(GameMode.Spectator);
      eventData.player.setDynamicProperty("dd:isRestricted", true);
    }
    if (
      ($oDimTpToggle === true && $to === "minecraft:nether") ||
      $to !== "minecraft:the_end"
    ) {
      if (eventData.player.getSpawnPoint()) {
        player.setDynamicProperty("dd:fromLocX", $spawnPointx);
        player.setDynamicProperty("dd:fromLocY", $spawnPointy);
        player.setDynamicProperty("dd:fromLocZ", $spawnPointz);
        system.runTimeout(() => {
          player.teleport(
            { x: $spawnPointx, y: $spawnPointy, z: $spawnPointz },
            { dimension: $spawnPointDim },
          );
        }, $oDimTimer * 20);
      }
      {
        player.setDynamicProperty("dd:fromLocX", $worldSpawnx);
        player.setDynamicProperty("dd:fromLocY", $worldSpawny);
        player.setDynamicProperty("dd:fromLocZ", $worldSpawnz);
        system.runTimeout(() => {
          player.teleport(
            { x: $worldSpawnx, y: $worldSpawny, z: $worldSpawnz },
            { dimension: world.getDimension("minecraft:overworld") },
          );
        }, $oDimTimer * 20);
      }
      player.setDynamicProperty("dd:isTpPendant", "other");
    }
    if (
      ($oDimMsgToggle === true && $to !== "minecraft:nether") ||
      $to !== "minecraft:the_end"
    ) {
      system.runTimeout(() => {
        eventData.player.onScreenDisplay.setActionBar($oDimMsg);
      }, $oDimMsgTimer * 20);
    }
    // Nether Restrictions
    if ($netherEnabled === true && $to === "minecraft:nether") {
      eventData.player.inputPermissions.setPermissionCategory(2, false);
      eventData.player.setGameMode(GameMode.Spectator);
      eventData.player.setDynamicProperty("dd:isRestricted", true);
    }
    if ($netherTpToggle === true && $to === "minecraft:nether") {
      player.setDynamicProperty("dd:isTpPendant", "nether");
      player.setDynamicProperty("dd:fromLocX", $fromx);
      player.setDynamicProperty("dd:fromLocY", $fromy);
      player.setDynamicProperty("dd:fromLocZ", $fromz);
      system.runTimeout(() => {
        player.teleport($fromLoc, { dimension: $fromDim });
      }, $netherTimer * 20);
    }
    if ($netherMsgToggle === true && $to === "minecraft:nether") {
      system.runTimeout(() => {
        eventData.player.onScreenDisplay.setActionBar($netherMsg);
      }, $netherMsgTimer * 20);
    }
    /// End Restrictions
    if ($endEnabled === true && $to === "minecraft:the_end") {
      eventData.player.inputPermissions.setPermissionCategory(2, false);
      eventData.player.setGameMode(GameMode.Spectator);
      eventData.player.setDynamicProperty("dd:isRestricted", true);
    }
    if ($endTpToggle === true && $to === "minecraft:the_end") {
      player.setDynamicProperty("dd:isTpPendant", "end");
      player.setDynamicProperty("dd:fromLocX", $fromx);
      player.setDynamicProperty("dd:fromLocY", $fromy);
      player.setDynamicProperty("dd:fromLocZ", $fromz);
      system.runTimeout(() => {
        player.teleport(
          { x: $fromx, y: $fromy + 2, z: $fromz },
          { dimension: $fromDim },
        );
        system.runTimeout(() => {
          $FblockTpChecker(
            player,
            "minecraft:end_portal_frame",
            $fromx,
            $fromy,
            $fromz,
            $fromDim,
          );
        }, 5);
      }, $endTimer * 20);
    }
    if ($endMsgToggle === true && $to === "minecraft:the_end") {
      system.runTimeout(() => {
        eventData.player.onScreenDisplay.setActionBar($endMsg);
      }, $endMsgTimer * 20);
    }
  }
  if (
    ($to === "minecraft:overworld" && $from === "minecraft:nether") ||
    $from === "minecraft:the_end"
  ) {
    eventData.player.inputPermissions.setPermissionCategory(2, true);
    eventData.player.setGameMode(GameMode.Survival);
    eventData.player.setDynamicProperty("dd:isRestricted", false);
    player.setDynamicProperty("dd:isTpPendant", false);
  }
});
