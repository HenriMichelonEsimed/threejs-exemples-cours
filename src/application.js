import * as THREE from 'three/webgpu'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export class Application {
    
    constructor() {
        this.renderer = new THREE.WebGPURenderer({antialias: true})
        this.renderer.setSize(window.innerWidth, window.innerHeight)
        this.renderer.shadowMap.enabled = true
        document.body.appendChild(this.renderer.domElement)

        this.scene = new THREE.Scene()
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)

        const geometry = new THREE.BoxGeometry(1, 1, 1)
        const material = new THREE.MeshPhongMaterial({
            color: 0xFF0000,  
            flatShading: true,
        })
        const cube = new THREE.Mesh(geometry, material)
        cube.position.y = 2.0
        cube.castShadow = true
        this.scene.add(cube)

        const ambient = new THREE.AmbientLight(0xFFFFFF, 0.01)
        this.scene.add(ambient)

        const controls = new OrbitControls(this.camera, this.renderer.domElement)
        controls.enableDamping = true
        controls.dampingFactor = 0.05
        controls.target.set(0, 0, 0)
        this.camera.position.set(3, 3, 5)
        controls.update()

        const sun = new THREE.DirectionalLight(0xFFFFFF, 1.0)
        sun.position.set(30, 50, 0)
        sun.target.position.set(0, 0, 0)
        sun.castShadow = true
        sun.shadow.camera.left = -100
        sun.shadow.camera.right = 100
        sun.shadow.camera.top = 100
        sun.shadow.camera.bottom = -100
        sun.shadow.camera.near = 1
        sun.shadow.camera.far = 200
        sun.shadow.mapSize.set(2048, 2048)
        this.scene.add(sun)

        const sunHelper = new THREE.DirectionalLightHelper(sun)
        this.scene.add(sunHelper)

        const planeSize = 400
        const repeats = planeSize / 2
        const loader = new THREE.TextureLoader()
        const floorTexture = loader.load('textures/ganges_river_pebbles_diff_1k.jpg')
        floorTexture.wrapS = THREE.RepeatWrapping
        floorTexture.wrapT = THREE.RepeatWrapping
        floorTexture.repeat.set(repeats, repeats)
        floorTexture.magFilter = THREE.NearestFilter
        floorTexture.colorSpace = THREE.SRGBColorSpace
        const floorTextureNormal = loader.load('textures/ganges_river_pebbles_nor_gl_1k.jpg')
        floorTextureNormal.wrapS = THREE.RepeatWrapping
        floorTextureNormal.wrapT = THREE.RepeatWrapping
        floorTextureNormal.repeat.set(repeats, repeats)
        floorTextureNormal.magFilter = THREE.NearestFilter
        floorTextureNormal.colorSpace = THREE.LinearSRGBColorSpace
        const floorTextureARM = loader.load('textures/ganges_river_pebbles_arm_1k.jpg')
        floorTextureARM.wrapS = THREE.RepeatWrapping
        floorTextureARM.wrapT = THREE.RepeatWrapping
        floorTextureARM.repeat.set(repeats, repeats)
        floorTextureARM.magFilter = THREE.NearestFilter
        floorTextureARM.colorSpace = THREE.LinearSRGBColorSpace

        const planeMatPBR = new THREE.MeshStandardMaterial ({
            map: floorTexture,
            normalMap: floorTextureNormal,
            normalScale: new THREE.Vector2(2.0, 2.0),
            aoMap: floorTextureARM,          // R
            roughnessMap: floorTextureARM,   // G
            // metalnessMap: floorTextureARM,   // B
            roughness: 1.0,       
            metalness: 1.0,      
            });

        const planeGeo = new THREE.PlaneGeometry(planeSize, planeSize)
        const planeMesh = new THREE.Mesh(planeGeo, planeMatPBR)
        planeMesh.receiveShadow = true
        planeMesh.rotation.x = Math.PI * -.5
        planeMesh.position.y = -0.1
        this.scene.add(planeMesh)

        const gltfLoader = new GLTFLoader();
        gltfLoader.load('models/spruce1.glb', (gltf) => {
            const obj = gltf.scene
            obj.position.z = -20
            obj.traverse(o => { 
            if (o.isMesh) { 
                o.castShadow = true; 
                o.receiveShadow = true; 
            }})
            this.scene.add(obj)
        });

        this.renderer.domElement.addEventListener('click', (event) => {
            const rect = this.renderer.domElement.getBoundingClientRect()
            const mouse = new THREE.Vector2(
                ((event.clientX - rect.left) / rect.width) * 2 - 1,
                -((event.clientY - rect.top) / rect.height) * 2 + 1
            )
            const raycaster = new THREE.Raycaster()
            raycaster.setFromCamera(mouse, this.camera)
            const intersects = raycaster.intersectObjects(this.scene.children, true)
            const hit = intersects.find(i => i.object)
            if (hit) {
                console.log(`Objet ID sous le curseur : ${hit.object.id}`)
            }
        });

        this.renderer.setAnimationLoop(this.render.bind(this))
    }

    render() {
        this.renderer.render(this.scene, this.camera);
    }

}
