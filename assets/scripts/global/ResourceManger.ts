import { assetManager } from "cc"
import { AssetType } from "./Enums";
import { Global } from "./Global";
import { ResourcePool } from "./ResourcePool";

export default class ResourceManger {
    // 分包资源
    private bundle_map: Object = {};
    // 音频资源
    public audio_map = {};

    // 单例
    private static rm: ResourceManger = null;
    public static get instance() {
        if (!this.rm) {
            this.rm = new ResourceManger();
        }
        return this.rm;
    }


    // 加载分包
    public async load_bundle(name: string, ratio: number = 0): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            // 加载资源包
            assetManager.loadBundle(name, (err: any, bundle: any) => {
                if (err) {
                    // 加载失败处理
                    console.error(name + " --------------------------load errors>>>", err);
                    // 注意：这里应该调用 reject，但原代码没有，可能需要修复
                } else {
                    // 加载成功，将包存储到映射表中
                    this.bundle_map[name] = bundle;
                    console.log(name + " load success");

                    // 更新全局加载进度
                    Global.loading_progress = Global.loading_progress + ratio;

                    // 解析 Promise
                    resolve && resolve();
                }
            });
        });
    }

    /*
     * 从指定包中加载资源
     * name 包名称
     * type 资源类型配置（包含路径和类型信息）
     * ratio 该资源占总体加载进度的权重比例
     */
    public async load_resource(name: string, type: any, ratio: number = 0): Promise<void> {
        // 用于记录进度计算的临时数组
        let arr: number[] = [];

        return new Promise<void>((resolve, reject) => {
            // 从指定包中按目录加载资源
            this.bundle_map[name].loadDir(
                type.path,        // 资源路径
                type.type,        // 资源类型
                // 加载进度回调
                (finished: number, total: number) => {
                    // 计算当前资源加载进度
                    let date = ratio * finished / total;
                    arr.push(date);

                    // 更新全局加载进度
                    if (arr.length == 1) {
                        // 第一次进度更新，直接累加
                        Global.loading_progress = Global.loading_progress + date;
                    } else {
                        // 后续更新，累加增量部分
                        Global.loading_progress = Global.loading_progress +
                            (arr[arr.length - 1] - arr[arr.length - 2]);
                    }
                    console.log("date >>",date," Global.loading_progress>",Global.loading_progress);
                },
                // 加载完成回调
                (err: any, assets: any[]) => {
                    try {
                        if (err) {
                            // 加载错误处理
                            console.error("load_resource error >>>", name + ">>" + type.path, " err>", err, "assets>", assets);
                            resolve && resolve();
                        } else {
                            // 加载成功，处理资源
                            assets?.forEach(element => {
                                switch (type) {
                                    case AssetType.Prefab:
                                        // 预制体资源：存储到资源池
                                        ResourcePool.instance.set_prefab(element.data.name, element);
                                        // console.log("prefab>> " + element.data.name + " ")
                                        break;
                                    case AssetType.Sound:
                                        // 音频资源：存储到音频映射表
                                        this.audio_map[element.name] = element;
                                        // console.log("sound>> " + element.name + " ")
                                        break;
                                }
                            });
                            console.log(name + ">>" + type.path + "loaded success");
                            resolve && resolve();
                        }
                    } catch (error) {
                        // 异常处理
                        console.log("catch:", name + ">>" + type.path + "loaded error:", error);
                    }
                }
            );
        });
    }

    /**
     * 获取音频片段
     * name 音频资源名称
     */
    public get_audio(name: string) {
        return this.audio_map[name];
    }
}