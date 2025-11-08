import { _decorator, Button, CCString, Component, director, game, instantiate, Node, ProgressBar, Sprite, tween, Vec3 } from 'cc';
const { ccclass, property } = _decorator;
import { Global } from '../global/Global';
import ResourceManger from '../global/ResourceManger';
import { AssetType } from '../global/Enums';

@ccclass('Loading')
export class Loading extends Component {
    // 是否加载
    private isload = true;

    // 进度条
    @property({ type: Sprite })
    loading_bar: ProgressBar;

    // 插屏广告
    @property({ type: CCString })
    ad_intersitial_id: string;
    // 激励广告
    @property({ type: CCString })
    ad_video_id: string;

    // -------------------------------- 生命周期 --------------------------------
    onLoad() {
        // 锁定游戏帧率60
        game.frameRate = 60;
    }



    async start() {
        // 添加广告id
        Global.ad_intersitial_id = this.ad_intersitial_id;
        Global.ad_video_id = this.ad_video_id;

        // 加载资源
        await this.loadRes();
    }



    update(deltaTime: number) {
        if (!this.isload) return;
        this.loading_bar.progress = Global.loading_progress;
        if (Global.loading_progress >= 0.99) {
            this.isload = false;
            this.start_game();
        }
    }
    // -------------------------------- 生命周期 --------------------------------



    // 加载资源
    async loadRes() {
        // 加载分包
        await ResourceManger.instance.load_bundle("anim", 0.2);
        await ResourceManger.instance.load_bundle("audio", 0.2);
        await ResourceManger.instance.load_bundle("images", 0.2);
        await ResourceManger.instance.load_bundle("prefabs", 0.4);
        // 从分包中加载资源
        // await ResourceManger.instance.load_resource("anim", AssetType.Prefab, 0.1)
        // await ResourceManger.instance.load_resource("res", AssetType.Sound, 0.1)

        // 预加载main场景
        director.preloadScene("main", () => {
            console.log(">>>main scene preload completed.");
        });
    }



    // 开始游戏
    start_game() {
        director.loadScene("main");
    }
}